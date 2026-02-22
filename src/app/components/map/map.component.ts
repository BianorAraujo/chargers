import { Component, OnInit, AfterViewInit, inject, signal, ElementRef, ViewChild } from '@angular/core';
import { ChargePointService } from '../../services/charge-point.service';
import { ChargePoint } from '../../models/charge-point.model';
import { CommonModule } from '@angular/common';

declare const google: any;

@Component({
  selector: 'app-map',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './map.component.html',
  styleUrl: './map.component.css'
})
export class MapComponent implements OnInit, AfterViewInit {
  @ViewChild('mapContainer') mapContainer!: ElementRef;
  
  private chargePointService = inject(ChargePointService);

  chargePoints = signal<ChargePoint[]>([]);
  selectedChargePoint = signal<ChargePoint | null>(null);
  map: any;
  markers: any[] = [];

  center = { lat: 53.3498, lng: -6.2603 };
  zoom = 12;

  ngOnInit(): void {
    this.chargePointService.getChargePoints().subscribe(data => {
      this.chargePoints.set(data);
      if (this.map) {
        this.addMarkers(data);
      }
    });
  }

  ngAfterViewInit(): void {
    if (typeof google !== 'undefined' && google.maps) {
      this.initMap();
    }
  }

  initMap(): void {
    const mapOptions: any = {
      center: this.center,
      zoom: this.zoom,
      mapTypeId: 'roadmap',
      zoomControl: true,
      mapTypeControl: false,
      streetViewControl: false,
      fullscreenControl: true
    };

    this.map = new google.maps.Map(this.mapContainer.nativeElement, mapOptions);
    
    const points = this.chargePoints();
    if (points.length > 0) {
      this.addMarkers(points);
    }
  }

  addMarkers(points: ChargePoint[]): void {
    this.markers.forEach(marker => marker.setMap(null));
    this.markers = [];

    points.forEach(point => {
      const numConnectors = this.getTotalConnectors(point);
      const marker = new google.maps.Marker({
        position: { lat: point.Latitude, lng: point.Longitude },
        map: this.map,
        title: point.Address,
        icon: {
          path: 'M12,2C8.13,2,5,5.13,5,9c0,5.25,7,13,7,13s7-7.75,7-13C19,5.13,15.87,2,12,2z',
          fillColor: '#22C55E',
          fillOpacity: 1,
          strokeColor: '#166534',
          strokeWeight: 2,
          scale: 1.5,
          anchor: new google.maps.Point(12, 22),
          labelOrigin: new google.maps.Point(12, 10)
        },
        label: {
          text: numConnectors.toString(),
          color: 'white',
          fontSize: '11px',
          fontWeight: 'bold'
        },
        animation: google.maps.Animation.DROP
      });

      marker.addListener('click', () => {
        this.selectedChargePoint.set(point);
        this.map.panTo({ lat: point.Latitude, lng: point.Longitude });
      });

      this.markers.push(marker);
    });

    console.log(`Added ${this.markers.length} markers`);
  }

  getTotalConnectors(point: ChargePoint): number {
    let total = 0;
    if (point['Max. Sim. CCS']) total += point['Max. Sim. CCS'];
    if (point['Max. Sim. CHAdeMo']) total += point['Max. Sim. CHAdeMo'];
    if (point['Max. Sim. Fast AC']) total += point['Max. Sim. Fast AC'];
    if (point['Max. Sim. AC Socket']) total += point['Max. Sim. AC Socket'];
    return total || 1;
  }

  closePopup(): void {
    this.selectedChargePoint.set(null);
  }

  getSocketInfo(point: ChargePoint): { type: string; count: number; kw: string; icon: string }[] {
    const sockets: { type: string; count: number; kw: string; icon: string }[] = [];
    
    if (point['Max. Sim. CCS'] && point['Max. Sim. CCS'] > 0) {
      sockets.push({ 
        type: 'CCS', 
        count: point['Max. Sim. CCS'], 
        kw: String(point['CCS kWs'] || 'N/A'),
        icon: 'assets/images/ccs2.png'
      });
    }
    if (point['Max. Sim. CHAdeMo'] && point['Max. Sim. CHAdeMo'] > 0) {
      sockets.push({ 
        type: 'CHAdeMo', 
        count: point['Max. Sim. CHAdeMo'], 
        kw: String(point['CHAdeMO kWs'] || 'N/A'),
        icon: 'assets/images/chademo.png'
      });
    }
    if (point['Max. Sim. Fast AC'] && point['Max. Sim. Fast AC'] > 0) {
      sockets.push({ 
        type: 'AC Fast', 
        count: point['Max. Sim. Fast AC'], 
        kw: String(point['AC Fast kWs'] || 'N/A'),
        icon: 'assets/images/gbt.png'
      });
    }
    if (point['Max. Sim. AC Socket'] && point['Max. Sim. AC Socket'] > 0) {
      sockets.push({ 
        type: 'AC Socket', 
        count: point['Max. Sim. AC Socket'], 
        kw: String(point['AC Socket kWs'] || 'N/A'),
        icon: 'assets/images/supercharger.png'
      });
    }
    
    return sockets;
  }
}
