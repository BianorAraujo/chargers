import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { ChargePoint } from '../models/charge-point.model';

@Injectable({
  providedIn: 'root'
})
export class ChargePointService {
  private http = inject(HttpClient);
  private dataUrl = 'assets/data/charge-points.json';

  getChargePoints(): Observable<ChargePoint[]> {
    return this.http.get<ChargePoint[]>(this.dataUrl);
  }
}
