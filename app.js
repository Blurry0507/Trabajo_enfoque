const addBtn = document.querySelector('.addMemberBtn button');
const darkBg = document.querySelector('.dark_bg');
const popup = document.querySelector('.popup');
const closeBtn = document.querySelector('.closeBtn');
const submitBtn = document.querySelector('.submitBtn');
const modalTitle = document.querySelector('.modalTitle');
const userInfo = document.querySelector('.userInfo');
const entries = document.querySelector('.showEntries');
const pagination = document.querySelector('.pagination');
const tableSizeSelect = document.getElementById('table_size');
const searchInput = document.getElementById('search');
const imgInput = document.querySelector('.img');
const uploadImg = document.getElementById('uploadimg');
const form = document.getElementById('myForm');

const nombre = document.getElementById('nombre');
const apellidos = document.getElementById('apellidos');
const dni = document.getElementById('dni');
const fechaNacimiento = document.getElementById('fechaNacimiento');
const fechaCita = document.getElementById('fechaCita');
const horaCita = document.getElementById('horaCita');
const observaciones = document.getElementById('observaciones');

let pacientes = JSON.parse(localStorage.getItem('pacientes')) || [];
let data = [...pacientes];
let isEdit = false;
let editIndex = null;
let tableSize = 5;
let currentPage = 1;


addBtn.onclick = () => {
    isEdit = false;
    modalTitle.textContent = "Registrar cita";
    submitBtn.textContent = "Guardar";
    form.reset();
    imgInput.src = "./img/pic1.png";
    darkBg.classList.add('active');
    popup.classList.add('active');
}

closeBtn.onclick = () => {
    darkBg.classList.remove('active');
    popup.classList.remove('active');
}

uploadImg.onchange = () => {
    const reader = new FileReader();
    reader.onload = e => imgInput.src = e.target.result;
    reader.readAsDataURL(uploadImg.files[0]);
}


function validarFormulario() {
    const nombreRegex = /^[A-Za-zÁÉÍÓÚáéíóúÑñ ]+$/;
    if (!nombre.value.trim() || !nombreRegex.test(nombre.value.trim())) {
        alert("Nombre inválido. Solo se permiten letras y espacios.");
        return false;
    }

    if (!apellidos.value.trim() || !nombreRegex.test(apellidos.value.trim())) {
        alert("Apellidos inválidos. Solo se permiten letras y espacios.");
        return false;
    }

    const dniRegex = /^\d{7,8}[A-Za-z]?$/;
    if (!dniRegex.test(dni.value.trim())) {
        alert("DNI inválido. Debe contener 7-8 números y opcional letra.");
        return false;
    }

    if (!fechaNacimiento.value) {
        alert("Debes seleccionar una fecha de nacimiento.");
        return false;
    }
    const hoy = new Date();
    const fnac = new Date(fechaNacimiento.value);
    if (fnac > hoy) {
        alert("La fecha de nacimiento no puede ser futura.");
        return false;
    }

    if (!fechaCita.value || !horaCita.value) {
        alert("Debes seleccionar fecha y hora de la cita.");
        return false;
    }
    const cita = new Date(`${fechaCita.value}T${horaCita.value}`);
    if (cita < new Date()) {
        alert("La cita no puede ser en el pasado.");
        return false;
    }

    if (observaciones.value.length > 300) {
        alert("Observaciones demasiado largas (máx. 300 caracteres).");
        return false;
    }

    return true;
}


form.onsubmit = e => {
    e.preventDefault();

    if (!validarFormulario()) return;

    const paciente = {
        foto: imgInput.src,
        nombre: nombre.value.trim(),
        apellidos: apellidos.value.trim(),
        dni: dni.value.trim(),
        fechaNacimiento: fechaNacimiento.value,
        fechaCita: fechaCita.value,
        horaCita: horaCita.value,
        observaciones: observaciones.value.trim()
    }

    if (isEdit) pacientes[editIndex] = paciente;
    else pacientes.unshift(paciente);

    localStorage.setItem('pacientes', JSON.stringify(pacientes));
    data = [...pacientes];
    closeBtn.click();
    render();
}


function render() {
    userInfo.innerHTML = "";
    const start = (currentPage - 1) * tableSize;
    const end = start + tableSize;
    const pageData = data.slice(start, end);

    pageData.forEach((p, i) => {
        userInfo.innerHTML += `
        <tr>
            <td>${start + i + 1}</td>
            <td><img src="${p.foto}" width="40"></td>
            <td>${p.nombre} ${p.apellidos}</td>
            <td>${p.dni}</td>
            <td>${p.fechaNacimiento}</td>
            <td>${p.fechaCita} ${p.horaCita}</td>
            <td>${p.observaciones}</td>
            <td>
                <button onclick="editar(${start + i})"><i class="fa fa-pen"></i></button>
                <button onclick="eliminar(${start + i})"><i class="fa fa-trash"></i></button>
            </td>
        </tr>`;
    });

    entries.textContent = `Mostrando ${start + 1} a ${Math.min(end, data.length)} de ${data.length}`;
    renderPagination();
}


function renderPagination() {
    pagination.innerHTML = "";
    const pages = Math.ceil(data.length / tableSize);
    for (let i = 1; i <= pages; i++) {
        pagination.innerHTML += `<button onclick="goPage(${i})" class="${i === currentPage ? 'active' : ''}">${i}</button>`;
    }
}

function goPage(i) {
    currentPage = i;
    render();
}


function editar(i) {
    isEdit = true;
    editIndex = i;
    const p = pacientes[i];

    nombre.value = p.nombre;
    apellidos.value = p.apellidos;
    dni.value = p.dni;
    fechaNacimiento.value = p.fechaNacimiento;
    fechaCita.value = p.fechaCita;
    horaCita.value = p.horaCita;
    observaciones.value = p.observaciones;
    imgInput.src = p.foto;

    modalTitle.textContent = "Editar paciente";
    submitBtn.textContent = "Actualizar";
    darkBg.classList.add('active');
    popup.classList.add('active');
}


function eliminar(i) {
    if (confirm("¿Eliminar paciente?")) {
        pacientes.splice(i, 1);
        localStorage.setItem('pacientes', JSON.stringify(pacientes));
        data = [...pacientes];
        render();
    }
}

tableSizeSelect.onchange = () => {
    tableSize = +tableSizeSelect.value;
    currentPage = 1;
    render();
}

searchInput.oninput = () => {
    const val = searchInput.value.toLowerCase();
    data = pacientes.filter(p =>
        `${p.nombre} ${p.apellidos}`.toLowerCase().includes(val) ||
        p.dni.includes(val)
    );
    currentPage = 1;
    render();
}

render();
