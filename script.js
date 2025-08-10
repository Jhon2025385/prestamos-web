// Array para guardar los préstamos en memoria
let prestamos = [];
let idCounter = 1;

// Referencias a elementos HTML
const form = document.getElementById("prestamoForm");
const tbody = document.querySelector("#tablaPrestamos tbody");

// Evento al enviar el formulario
form.addEventListener("submit", function(event) {
  event.preventDefault();

  // Obtener datos del formulario
  const nombre = document.getElementById("nombreCliente").value.trim();
  const monto = parseFloat(document.getElementById("montoPrestamo").value);
  const fecha = document.getElementById("fechaPrestamo").value;
  const fechaProximoPago = new Date(fecha);
fechaProximoPago.setMonth(fechaProximoPago.getMonth() + 1);
fechaProximoPago: fechaProximoPago.toISOString().slice(0,10),
  const cuotas = parseInt(document.getElementById("numCuotas").value);

  // Validar (ya se exige en HTML, pero reforzamos)
  if (!nombre || isNaN(monto) || monto <= 0 || !fecha || isNaN(cuotas) || cuotas <= 0) {
    alert("Por favor, complete todos los campos correctamente.");
    return;
  }

  // Calcular interés y totales
  const interes = 0.10; // 10%
  const totalPagar = monto * (1 + interes);
  const cuotaMensual = totalPagar / cuotas;

  // Crear objeto préstamo
  const prestamo = {
    id: idCounter++,
    cliente: nombre,
    monto: monto,
    interes: interes,
    totalPagar: totalPagar,
    cuotaMensual: cuotaMensual,
    saldoPendiente: totalPagar,
    estado: "Activo",
    fechaPrestamo: fecha,
    numCuotas: cuotas,
    cuotasPagadas: 0
  };

  // Guardar préstamo en array
  prestamos.push(prestamo); guardarDatos();

  // Actualizar la tabla en pantalla
  mostrarPrestamos();

  // Limpiar formulario
  form.reset();
});

// Función para mostrar préstamos en la tabla
function mostrarPrestamos() {
  tbody.innerHTML = ""; // limpiar tabla

  prestamos.forEach(prestamo => {
    const fila = document.createElement("tr");

    fila.innerHTML = `
      <td>${prestamo.id}</td>
      <td>${prestamo.cliente}</td>
      <td>${prestamo.monto.toFixed(2)}</td>
      <td>${(prestamo.interes * 100).toFixed(2)}%</td>
      <td>${prestamo.totalPagar.toFixed(2)}</td>
      <td>${prestamo.cuotaMensual.toFixed(2)}</td>
      <td>${prestamo.saldoPendiente.toFixed(2)}</td>
      <td>${prestamo.estado}</td>
    `;

    tbody.appendChild(fila);
    function guardarDatos() {
  localStorage.setItem("prestamos", JSON.stringify(prestamos));
}
function cargarDatos() {
  const datos = localStorage.getItem("prestamos");
  if (datos) {
    prestamos = JSON.parse(datos);
    // Actualizar el idCounter para que no se repitan IDs
    if (prestamos.length > 0) {
      idCounter = prestamos[prestamos.length - 1].id + 1;
    }
    mostrarPrestamos();
  }
}
  });
  cargarDatos();

  const pagoForm = document.getElementById("pagoForm");

pagoForm.addEventListener("submit", function(event) {
  event.preventDefault();

  const idPago = parseInt(document.getElementById("idPrestamoPago").value);
  const valorPago = parseFloat(document.getElementById("valorPago").value);
  const fechaPago = document.getElementById("fechaPago").value;

  if (isNaN(idPago) || isNaN(valorPago) || valorPago <= 0 || !fechaPago) {
    alert("Por favor, complete todos los campos correctamente para el pago.");
    return;
  }

  // Buscar préstamo por ID
  const prestamo = prestamos.find(p => p.id === idPago);

  if (!prestamo) {
    alert("No se encontró el préstamo con ese ID.");
    return;
  }

  if (prestamo.estado === "Pagado") {
    alert("Este préstamo ya está pagado.");
    return;
  }

  if (valorPago > prestamo.saldoPendiente) {
    alert("El valor del pago no puede ser mayor que el saldo pendiente.");
    return;
  }

  // Actualizar saldo pendiente y cuotas pagadas
  prestamo.saldoPendiente -= valorPago;
  prestamo.cuotasPagadas += 1;

  // Cambiar estado si saldo es cero o menos (por seguridad)
  if (prestamo.saldoPendiente <= 0) {
    prestamo.saldoPendiente = 0;
    prestamo.estado = "Pagado";
  }

  guardarDatos();
  function mostrarPrestamos() {
  tbody.innerHTML = "";

  prestamos.forEach(prestamo => {
    const fila = document.createElement("tr");

    fila.innerHTML = `
      <td>${prestamo.id}</td>
      <td>${prestamo.cliente}</td>
      <td>${prestamo.monto.toFixed(2)}</td>
      <td>${(prestamo.interes * 100).toFixed(2)}%</td>
      <td>${prestamo.totalPagar.toFixed(2)}</td>
      <td>${prestamo.cuotaMensual.toFixed(2)}</td>
      <td>${prestamo.saldoPendiente.toFixed(2)}</td>
      <td>${prestamo.estado}</td>
      <td>
        <button onclick="editarPrestamo(${prestamo.id})">Editar</button>
        <button onclick="eliminarPrestamo(${prestamo.id})">Eliminar</button>
        <button onclick="marcarPagado(${prestamo.id})">Marcar Pagado</button>
      </td>
    `;

    tbody.appendChild(fila);
  });
}

function editarPrestamo(id) {
  const prestamo = prestamos.find(p => p.id === id);
  if (!prestamo) return alert("Préstamo no encontrado.");

  const nuevoCliente = prompt("Editar nombre del cliente:", prestamo.cliente);
  if (nuevoCliente !== null && nuevoCliente.trim() !== "") {
    prestamo.cliente = nuevoCliente.trim();
  }

  const nuevoMontoStr = prompt("Editar monto del préstamo:", prestamo.monto);
  const nuevoMonto = parseFloat(nuevoMontoStr);
  if (!isNaN(nuevoMonto) && nuevoMonto > 0) {
    prestamo.monto = nuevoMonto;
    prestamo.totalPagar = nuevoMonto * (1 + prestamo.interes);
    prestamo.cuotaMensual = prestamo.totalPagar / prestamo.numCuotas;
    // Ajustar saldo pendiente proporcionalmente
    prestamo.saldoPendiente = prestamo.totalPagar - (prestamo.cuotasPagadas * prestamo.cuotaMensual);
    if (prestamo.saldoPendiente < 0) prestamo.saldoPendiente = 0;
    if (prestamo.saldoPendiente === 0) prestamo.estado = "Pagado"; else prestamo.estado = "Activo";
  }

  guardarDatos();
  mostrarPrestamos();
}

function eliminarPrestamo(id) {
  if (!confirm("¿Seguro quieres eliminar este préstamo?")) return;
  prestamos = prestamos.filter(p => p.id !== id);
  guardarDatos();
  mostrarPrestamos();
}

function marcarPagado(id) {
  const prestamo = prestamos.find(p => p.id === id);
  if (!prestamo) return alert("Préstamo no encontrado.");

  prestamo.saldoPendiente = 0;
  prestamo.estado = "Pagado";
  guardarDatos();
  mostrarPrestamos();
}

  alert("Pago registrado correctamente.");
});

// Actualizar fecha próximo pago sumando 1 mes a la fecha del pago
let nuevaFecha = new Date(fechaPago);
nuevaFecha.setMonth(nuevaFecha.getMonth() + 1);
prestamo.fechaProximoPago = nuevaFecha.toISOString().slice(0,10);

function revisarAlertas() {
  const hoy = new Date().toISOString().slice(0,10);
  let mensajes = [];

  prestamos.forEach(prestamo => {
    if (prestamo.estado === "Activo" && prestamo.fechaProximoPago < hoy) {
      mensajes.push(`Préstamo ID ${prestamo.id} de ${prestamo.cliente} está atrasado. Fecha límite: ${prestamo.fechaProximoPago}`);
    }
  });

  if (mensajes.length > 0) {
    alert("⚠️ Atención, pagos atrasados:\n\n" + mensajes.join("\n"));
  }
}

revisarAlertas();
}