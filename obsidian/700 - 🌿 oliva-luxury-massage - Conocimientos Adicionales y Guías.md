---
title: 📖 Conocimientos Adicionales y Guías
project: oliva-luxury-massage
tags: [negocio, dominio, reglas, billetera, pasarelas, bancos, gateways]
type: guía-negocio
---

# 📖 Dominio de Negocio, Guías e Integraciones Externas

## 📌 Contexto de Dominio (.brain/knowledge/domain_context.md)
# Domain Context — Oliva Luxury Massage

- **Negocio:** Spa boutique de masajes terapéuticos, relajantes y de lujo.
- **Modalidad:** Exclusivamente **Solo con Cita** (`9:00 AM - 8:30 PM`, todos los días).
- **Pagos aceptados:** Efectivo (`cash`) y Zelle (`zelle`).
- **Contactos:** `704-309-5428` (principal) / `984-833-7782` (secundario).
- **Redes:** TikTok `@olivalux`, Instagram `oliva_luxury_masaje`, Facebook `Karolina Mairena`.
- **Servicios de firma iniciales:**
  - `Masaje Relajante`: 60 min (`$100`), 90 min (`$150`)
  - `Masaje Terapéutico`: 70 min (`$120`), 90 min (`$160`)
  - `Masaje Oliva Luxury`: 60 min (`$100`), 80 min (`$130`)
- **Inclusiones estándar:** Aromaterapia, Toallas Calientes, Piedras Calientes, Compresas Herbales, Atención Personalizada.
- **Entidades:** `Service`, `Appointment`, `QuoteInvoice`, `BlogPost`, `Testimonial`, `FaqItem`, `Subscriber`.


---

## 🏦 Funciones Conectadas a Otras Aplicaciones (Bancos & Pasarelas de Pago)

### 1. Pasarelas de Pago & Métodos de Recarga / Retiro (Gateways)
* **Pago Móvil (Bolívares - VED)**: Integración con referencias bancarias y validación de comprobantes de pago de bancos nacionales (Mercantil, Banesco, Provincial, BDV).
* **Transferencias Bancarias Nacionales e Internacionales**: Módulo de registro de depósitos y solicitud de retiros con validación por número de referencia.
* **Criptomonedas & USDT**: Soporte conceptual y técnico para pasarelas de pago digitales y billeteras de activo estable.

### 2. Reglas de Validación Financiera
* **Billetera Multidivisa**: Control de saldos en divisa local y divisas de referencia.
* **Restricción de Saldo Negativo**: Salvaguardas a nivel de lógica de negocio y restricciones SQL (`CHECK (balance >= 0)`) en la base de datos para impedir operaciones sobregiro.
* **Inmutabilidad del Historial**: Toda transacción genera un registro inmutable con timestamp UTC e identificador de referencia único.

---
## 🤖 Análisis de la IA: Dominio y Reglas Financieras
* **Seguridad en Pasarelas**: La verificación previa mediante `walletService.ts` asegura que los fondos solo se acrediten tras la confirmación de la pasarela bancaria correspondiente.
* **Auditoría Transaccional**: La inmutabilidad de los registros transaccionales es clave para resolver disputas de clientes y conciliación bancaria.

---
## 🔗 Referencias Relacionadas
[[000 - 🌿 oliva-luxury-massage - Visión General|🌿 Visión General]]
