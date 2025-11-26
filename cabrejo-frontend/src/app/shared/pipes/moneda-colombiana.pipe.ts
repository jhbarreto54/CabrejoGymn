import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'monedaColombia',
  standalone: true
})
export class MonedaColombianaaPipe implements PipeTransform {
  transform(value: number, decimals: number = 0): string {
    if (value == null) return '$ 0';
    
    // Convertir a número entero si no hay decimales
    let numero = decimals === 0 ? Math.round(value) : value;
    
    // Separar enteros y decimales
    const partes = numero.toString().split('.');
    let enteros = partes[0];
    let decimalesParte = partes[1] || '';

    // Agregar separadores de miles (punto)
    enteros = enteros.replace(/\B(?=(\d{3})+(?!\d))/g, '.');

    // Formatear decimales si es necesario
    if (decimals > 0) {
      decimalesParte = (decimalesParte + '0'.repeat(decimals)).substring(0, decimals);
      return `$ ${enteros},${decimalesParte}`;
    }

    return `$ ${enteros}`;
  }
}
