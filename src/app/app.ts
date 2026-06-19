import { Component, computed, signal } from '@angular/core';
import type { Producto, LineaFactura } from './lib/types';
import { agregarProducto, calcularTotales } from './lib/calculos';

@Component({
  selector: 'app-root',
  imports: [],
  template: `
    <main class="page">
      <header class="hero">
        <div>
          <p class="eyebrow">Taller Dia B - Angular</p>
          <h1>Mini Facturador</h1>
          <p class="summary">
            Productos cargados: <strong>{{ productos().length }}</strong>
          </p>
        </div>
        <section class="totals" aria-label="Totales de factura">
          <span>Subtotal: \${{ totales().subtotal.toFixed(2) }}</span>
          <span>IVA: \${{ totales().iva.toFixed(2) }}</span>
          <strong>Total: \${{ totales().total.toFixed(2) }}</strong>
        </section>
      </header>

      <section class="layout">
        <section class="panel">
          <div class="section-title">
            <h2>Catalogo</h2>
            @if (cargando()) {
              <span>Cargando...</span>
            } @else {
              <span>{{ productos().length }} productos</span>
            }
          </div>

          <div class="catalog">
            @for (p of productos(); track p.id) {
              <article class="product">
                <div>
                  <span class="category">{{ p.categoria }}</span>
                  <h3>{{ p.nombre }}</h3>
                  <p>\${{ p.precio.toFixed(2) }}</p>
                </div>
                <button type="button" (click)="manejarAgregar(p)">Agregar</button>
              </article>
            }
          </div>
        </section>

        <aside class="panel cart">
          <div class="section-title">
            <h2>Carrito ({{ unidades() }})</h2>
            @if (lineas().length > 0) {
              <button class="ghost" type="button" (click)="vaciarCarrito()">Vaciar</button>
            }
          </div>

          @if (lineas().length === 0) {
            <p class="empty">Tu carrito esta vacio.</p>
          } @else {
            <div class="cart-lines">
              @for (linea of lineas(); track linea.producto.id) {
                <div class="cart-line">
                  <div>
                    <strong>{{ linea.producto.nombre }}</strong>
                    <span>{{ linea.cantidad }} x \${{ linea.producto.precio.toFixed(2) }}</span>
                  </div>
                  <strong>\${{ (linea.producto.precio * linea.cantidad).toFixed(2) }}</strong>
                </div>
              }
            </div>
          }
        </aside>
      </section>
    </main>
  `,
  styles: [
    `
      :host {
        display: block;
        min-height: 100vh;
        color: #172026;
        background: #f4f7f2;
        font-family:
          Inter, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
      }

      .page {
        width: min(1180px, calc(100% - 32px));
        margin: 0 auto;
        padding: 32px 0;
      }

      .hero {
        display: flex;
        align-items: end;
        justify-content: space-between;
        gap: 24px;
        padding: 28px 0;
        border-bottom: 1px solid #d9e1d2;
      }

      .eyebrow,
      .summary,
      .section-title span,
      .category,
      .cart-line span,
      .empty {
        color: #5f6c61;
      }

      .eyebrow {
        margin: 0 0 8px;
        font-size: 0.82rem;
        font-weight: 700;
        letter-spacing: 0;
        text-transform: uppercase;
      }

      h1,
      h2,
      h3,
      p {
        margin: 0;
      }

      h1 {
        font-size: 3rem;
        line-height: 1;
      }

      .summary {
        margin-top: 12px;
      }

      .totals {
        display: grid;
        gap: 8px;
        min-width: 240px;
        padding: 16px;
        border: 1px solid #cfd9c8;
        border-radius: 8px;
        background: #ffffff;
        box-shadow: 0 8px 24px rgba(41, 58, 45, 0.08);
      }

      .totals strong {
        font-size: 1.25rem;
      }

      .layout {
        display: grid;
        grid-template-columns: minmax(0, 1fr) minmax(300px, 380px);
        gap: 24px;
        margin-top: 24px;
        align-items: start;
      }

      .panel {
        padding: 20px;
        border: 1px solid #d9e1d2;
        border-radius: 8px;
        background: #ffffff;
      }

      .section-title {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 16px;
        margin-bottom: 18px;
      }

      h2 {
        font-size: 1.2rem;
      }

      .catalog {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
        gap: 12px;
      }

      .product {
        display: grid;
        gap: 14px;
        min-height: 172px;
        padding: 16px;
        border: 1px solid #e2e7dc;
        border-radius: 8px;
        background: #fbfcfa;
      }

      .product h3 {
        margin-top: 8px;
        font-size: 1rem;
      }

      .product p {
        margin-top: 8px;
        font-weight: 700;
      }

      .category {
        font-size: 0.78rem;
        font-weight: 700;
      }

      button {
        min-height: 40px;
        align-self: end;
        border: 0;
        border-radius: 8px;
        color: #ffffff;
        background: #176c5f;
        font-weight: 700;
        cursor: pointer;
      }

      button:hover {
        background: #11564c;
      }

      .ghost {
        min-height: 34px;
        padding: 0 12px;
        color: #176c5f;
        background: #e9f2ee;
      }

      .ghost:hover {
        background: #dbeae4;
      }

      .cart {
        position: sticky;
        top: 20px;
      }

      .empty {
        padding: 18px;
        border-radius: 8px;
        background: #f4f7f2;
        text-align: center;
      }

      .cart-lines {
        display: grid;
        gap: 12px;
      }

      .cart-line {
        display: flex;
        justify-content: space-between;
        gap: 12px;
        padding-bottom: 12px;
        border-bottom: 1px solid #edf0e8;
      }

      .cart-line div {
        display: grid;
        gap: 4px;
      }

      @media (max-width: 820px) {
        .hero,
        .layout {
          display: grid;
          grid-template-columns: 1fr;
        }

        .totals {
          min-width: 0;
        }

        .cart {
          position: static;
        }
      }
    `,
  ],
})
export class App {
  productos = signal<Producto[]>([]);
  lineas = signal<LineaFactura[]>([]);
  cargando = signal(true);
  totales = computed(() => calcularTotales(this.lineas()));
  unidades = computed(() => this.lineas().reduce((acc, linea) => acc + linea.cantidad, 0));

  constructor() {
    fetch('/productos.json')
      .then((respuesta) => respuesta.json())
      .then((datos: Producto[]) => this.productos.set(datos))
      .finally(() => this.cargando.set(false));
  }

  manejarAgregar(producto: Producto) {
    this.lineas.set(agregarProducto(this.lineas(), producto));
  }

  vaciarCarrito() {
    this.lineas.set([]);
  }
}
