import { useState, useEffect, useId, useRef } from 'react'
import { supabase } from './supabaseClient'
import Auth from './Auth'


// ---------- Miniaturas de carros (dibujo en amarillo según el modelo) ----------
const FORMAS_CARRO = {
  compacto: {
    nombre: 'Hatchback compacto',
    carroceria: 'M14 72 L14 54 Q14 49 19 47 L44 30 Q47 28 52 28 L116 28 Q128 28 136 38 L148 48 L176 54 Q188 57 188 66 L188 72 Z',
    vidrios: 'M30 45 L46 32 L112 32 Q120 32 126 39 L133 45 Z',
    reflejo: 'M34 44 L47 34 L70 34 L58 44 Z',
    pilar: 86, manijaY: 52, ruedas: [50, 152],
    luz: { x: 14, y: 50, h: 8 }, faro: 'M178 57 L187 60 L187 64 L176 62 Z',
  },
  picanto: {
    nombre: 'Hatchback',
    carroceria: 'M14 72 L14 55 Q14 50 18 48 L40 34 Q44 30 50 30 L110 30 Q122 30 130 38 L144 48 L178 54 Q190 57 190 66 L190 72 Z',
    vidrios: 'M28 46 L44 35 L108 35 Q117 35 123 41 L130 46 Z',
    reflejo: 'M32 45 L45 37 L66 37 L56 45 Z',
    pilar: 88, manijaY: 52, ruedas: [48, 154],
    luz: { x: 14, y: 52, h: 7 }, faro: 'M180 58 L189 60 L189 64 L178 63 Z',
  },
  alto: {
    nombre: 'Hatchback alto',
    carroceria: 'M16 72 L16 44 Q16 38 20 34 L34 18 Q37 15 42 15 L110 15 Q120 15 126 22 L140 42 L172 49 Q184 52 184 64 L184 72 Z',
    vidrios: 'M26 41 L38 21 L106 21 Q113 21 117 27 L129 41 Z',
    reflejo: 'M30 40 L40 24 L64 24 L56 40 Z',
    pilar: 84, manijaY: 49, ruedas: [52, 148],
    luz: { x: 16, y: 46, h: 8 }, faro: 'M174 52 L183 55 L183 60 L172 58 Z',
  },
  sedan: {
    nombre: 'Sedán',
    carroceria: 'M10 72 L10 56 Q10 51 16 50 L52 48 L64 35 Q67 31 74 31 L108 31 Q118 31 126 38 L140 48 L172 53 Q188 56 188 66 L188 72 Z',
    vidrios: 'M58 46 L68 35 L106 35 Q114 35 120 40 L128 46 Z',
    reflejo: 'M62 45 L70 37 L84 37 L78 45 Z',
    pilar: 92, manijaY: 52, ruedas: [44, 152],
    luz: { x: 10, y: 53, h: 6 }, faro: 'M176 57 L187 59 L187 63 L174 62 Z',
  },
  suv: {
    nombre: 'Camioneta',
    carroceria: 'M12 70 L12 46 Q12 40 18 38 L28 25 Q31 20 38 20 L118 20 Q128 20 134 28 L146 44 L178 50 Q190 53 190 64 L190 70 Z',
    vidrios: 'M24 41 L34 26 L114 26 Q121 26 126 32 L136 42 Z',
    reflejo: 'M28 40 L36 29 L60 29 L52 40 Z',
    pilar: 84, manijaY: 49, ruedas: [50, 152],
    luz: { x: 12, y: 46, h: 8 }, faro: 'M180 54 L189 57 L189 61 L178 59 Z',
  },
}

// Palabras clave -> tipo de carro (se revisan en este orden)
const MODELOS_CARRO = [
  ['picanto', ['picanto', 'morning']],
  ['alto', ['atos', 'santro', 'eon', 'wagon r']],
  ['suv', ['duster', 'tucson', 'sportage', 'captiva', 'creta', 'kicks', 'tracker', 'seltos', 'rav4', 'camioneta', 'suv', 'van', 'hilux', 'montero', 'fortuner']],
  ['sedan', ['sail', 'aveo', 'accent', 'rio', 'cerato', 'elantra', 'logan', 'symbol', 'corolla', 'versa', 'sentra', 'mazda 3', 'dzire', 'sedan', 'sedán']],
  ['compacto', ['grand i10', 'i10', 'i20', 'spark', 'beat', 'march', 'celerio', 'swift', 'kwid', 'sandero', 'mazda 2', 'onix', 'yaris', 'fit', 'hatchback']],
]

function detectarTipoCarro(texto) {
  const limpio = ' ' + String(texto || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim() + ' '
  for (const [tipo, palabras] of MODELOS_CARRO) {
    if (palabras.some(p => limpio.includes(' ' + p.normalize('NFD').replace(/[\u0300-\u036f]/g, '') + ' '))) return tipo
  }
  return 'compacto'
}

function MiniaturaCarro({ marca, modelo, className = '' }) {
  const idUnico = useId().replace(/:/g, '')
  const tipo = detectarTipoCarro(`${marca || ''} ${modelo || ''}`)
  const f = FORMAS_CARRO[tipo]
  const [rA, rB] = f.ruedas

  return (
    <svg viewBox="0 0 200 100" className={className} role="img" aria-label={`Taxi amarillo, ${f.nombre}`}>
      <defs>
        <clipPath id={`cp${idUnico}`}><path d={f.carroceria} /></clipPath>
      </defs>
      <ellipse cx="100" cy="88" rx="86" ry="5" fill="#000" opacity="0.18" />
      <path d={f.carroceria} fill="#F5C518" />
      <g clipPath={`url(#cp${idUnico})`}>
        <rect x="0" y="68" width="200" height="6" fill="#D9A800" />
        <path d={`M${f.pilar} 20 L${f.pilar} 74`} stroke="#C99A00" strokeWidth="1" />
      </g>
      <path d={f.vidrios} fill="#3B4A5A" />
      <path d={f.reflejo} fill="#6F8296" opacity="0.55" />
      <path d={`M${f.pilar - 10} ${f.manijaY} L${f.pilar - 2} ${f.manijaY}`} stroke="#C99A00" strokeWidth="2" strokeLinecap="round" />
      <rect x={f.luz.x} y={f.luz.y} width="5" height={f.luz.h} rx="1" fill="#D64545" />
      <path d={f.faro} fill="#FFF4C2" />
      {[rA, rB].map((cx) => (
        <g key={cx}>
          <circle cx={cx} cy="74" r="16" fill="#1b1b1b" />
          <circle cx={cx} cy="74" r="12" fill="#2a2a2a" />
          <circle cx={cx} cy="74" r="7" fill="#C9CDD3" />
          <circle cx={cx} cy="74" r="2.5" fill="#6b6f76" />
        </g>
      ))}
    </svg>
  )
}

// ---------- Estilo Apple: fuente, animaciones e interruptor ----------
const FUENTE_APPLE = '-apple-system, BlinkMacSystemFont, "SF Pro Display", "SF Pro Text", "Helvetica Neue", system-ui, sans-serif'

const CSS_APPLE = `
@keyframes subirHoja{from{transform:translateY(100%)}to{transform:translateY(0)}}
@keyframes fundirHoja{from{opacity:0;transform:scale(.97)}to{opacity:1;transform:none}}
@keyframes bajarAviso{from{opacity:0;transform:translateY(-16px)}to{opacity:1;transform:none}}
@keyframes aparecerPagina{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:none}}
.hoja-ios{animation:fundirHoja .2s ease-out}
@media (max-width:767px){
  .hoja-ios{animation:subirHoja .3s cubic-bezier(.2,.8,.2,1)}
  .hoja-ios::before{content:'';display:block;width:36px;height:5px;border-radius:999px;background:#c7c7cc;margin:-8px auto 12px}
}
.aviso-ios{animation:bajarAviso .3s cubic-bezier(.2,.8,.2,1)}
.pagina-ios{animation:aparecerPagina .25s ease-out}
@media (prefers-reduced-motion:reduce){.hoja-ios,.aviso-ios,.pagina-ios{animation:none}}
`

function InterruptorIOS({ activo, onChange, etiqueta, oscuro }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={activo}
      aria-label={etiqueta}
      onClick={() => onChange(!activo)}
      className={`relative shrink-0 w-[51px] h-[31px] rounded-full transition-colors duration-200 ${
        activo ? 'bg-[#34C759]' : oscuro ? 'bg-[#39393D]' : 'bg-[#E9E9EA]'
      }`}
    >
      <span
        className={`absolute top-[2px] left-[2px] w-[27px] h-[27px] rounded-full bg-white shadow-md transition-transform duration-200 ${
          activo ? 'translate-x-[20px]' : ''
        }`}
      />
    </button>
  )
}

// ---------- Íconos de trazo fino (estilo SF Symbols) ----------
const ICONOS = {
  taxi: <path d="M5 16l1.5-5a2 2 0 0 1 1.9-1.4h7.2A2 2 0 0 1 17.5 11L19 16M4 16h16v3H4zM7 19v1.5M17 19v1.5" />,
  dinero: <><rect x="2.5" y="6" width="19" height="12" rx="2" /><circle cx="12" cy="12" r="2.5" /><path d="M6 12h.01M18 12h.01" /></>,
  herramienta: <path d="M14.7 6.3a4 4 0 0 0-5.4 5.4L3 18l3 3 6.3-6.3a4 4 0 0 0 5.4-5.4l-2.5 2.5-2.4-.6-.6-2.4z" />,
  calendario: <><rect x="3.5" y="5" width="17" height="15.5" rx="2.5" /><path d="M3.5 10h17M8 3v4M16 3v4" /></>,
  documento: <path d="M7 3h7l4 4v14H7zM14 3v4h4M10 12h5M10 16h5" />,
  camara: <><path d="M4 8h3l1.5-2h7L17 8h3v11H4z" /><circle cx="12" cy="13" r="3.5" /></>,
  imagen: <><rect x="3.5" y="4.5" width="17" height="15" rx="2.5" /><circle cx="9" cy="10" r="1.6" /><path d="M4 17l5-4.5 4 3.5 3-2.5 4 3.5" /></>,
  lapiz: <path d="M4 20l1-4L16.5 4.5a2 2 0 0 1 2.8 0l.2.2a2 2 0 0 1 0 2.8L8 19zM14 7l3 3" />,
  papelera: <path d="M4 7h16M9 7V4.5h6V7M6.5 7l1 13h9l1-13M10 11v6M14 11v6" />,
  cerrar: <path d="M6 6l12 12M18 6L6 18" />,
  ojo: <><path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z" /><circle cx="12" cy="12" r="3" /></>,
  compartir: <><circle cx="9" cy="8" r="3.5" /><path d="M2.5 20c.6-3.7 3.2-5.5 6.5-5.5s5.9 1.8 6.5 5.5M17 8v6M14 11h6" /></>,
  usuario: <><circle cx="12" cy="8" r="4" /><path d="M4 21c1-4 4-6 8-6s7 2 8 6" /></>,
  grafica: <path d="M5 20V10M12 20V4M19 20v-7" />,
  alerta: <path d="M12 3.5l9.5 16.5h-19zM12 10v4.5M12 17.5v.01" />,
  lupa: <><circle cx="11" cy="11" r="6.5" /><path d="M16 16l4.5 4.5" /></>,
  etiqueta: <path d="M3.5 12.5V4.5h8l9 9-8 8zM8 8.5v.01" />,
  mas: <path d="M12 5v14M5 12h14" />,
  flecha: <path d="M9 6l6 6-6 6" />,
  regla: <><rect x="2.5" y="8" width="19" height="8" rx="1.5" /><path d="M7 8v3M11 8v4M15 8v3M19 8v4" /></>,
  sol: <><circle cx="12" cy="12" r="4" /><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6L7 7M17 17l1.4 1.4M18.4 5.6L17 7M7 17l-1.4 1.4" /></>,
  vacio: <path d="M3.5 13l2.5-8h12l2.5 8v6h-17zM3.5 13h5l1 2.5h5l1-2.5h5" />,
}

function Icono({ nombre, tam = 18, solo = false, className = '' }) {
  return (
    <svg
      width={tam}
      height={tam}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={`inline-block shrink-0 align-middle -mt-0.5 ${solo ? '' : 'mr-1.5'} ${className}`}
    >
      {ICONOS[nombre]}
    </svg>
  )
}

// Función para obtener la fecha exacta en Colombia (YYYY-MM-DD)
const obtenerFechaColombia = () => {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'America/Bogota',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit'
  }).format(new Date())
}

// Trae TODAS las filas (Supabase corta en 1000 por consulta)
async function traerTodo(construirQuery) {
  const TAM = 1000
  let desde = 0
  let todo = []
  while (true) {
    const { data, error } = await construirQuery().range(desde, desde + TAM - 1)
    if (error) { console.error(error); break }
    todo = todo.concat(data || [])
    if (!data || data.length < TAM) break
    desde += TAM
  }
  return todo
}

// Días hasta una fecha 'YYYY-MM-DD', usando el día de Colombia (sin desfase UTC)
const diasHastaVencimiento = (fechaStr) => {
  const [a, m, d] = String(fechaStr).slice(0, 10).split('-').map(Number)
  const [ha, hm, hd] = obtenerFechaColombia().split('-').map(Number)
  return Math.round((Date.UTC(a, m - 1, d) - Date.UTC(ha, hm - 1, hd)) / 86400000)
}

// Evita que textos con < > & rompan el reporte PDF
const escapeHtml = (txt) =>
  String(txt ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')

// '2026-11-05' -> '05/11/2026'
const formatearFechaCorta = (f) => (f ? String(f).slice(0, 10).split('-').reverse().join('/') : '')

// Orden del primer al último día (y por id si es el mismo día)
const ordenPorFechaAsc = (a, b) =>
  String(a.fecha).localeCompare(String(b.fecha)) ||
  String(a.id).localeCompare(String(b.id), undefined, { numeric: true })

export default function App() {
  const [session, setSession] = useState(null)
  const [tab, setTab] = useState('inicio') // 'inicio', 'finanzas', 'flota', 'documentos', 'perfil'

  // Identificador de Admin Principal
  const CORREO_ADMIN = 'santitapias1611@gmail.com'

  // Estado para el Modo Oscuro (se guarda en localStorage)
  const [darkMode, setDarkMode] = useState(() => {
    const guardado = localStorage.getItem('darkMode')
    if (guardado !== null) return guardado === 'true'
    return window.matchMedia?.('(prefers-color-scheme: dark)').matches ?? false
  })

  // Avisos tipo iOS (reemplazan a las alertas del navegador)
  const [aviso, setAviso] = useState(null)
  const temporizadorAviso = useRef(null)

  function avisar(mensaje) {
    const texto = String(mensaje ?? '')
    let tipo = 'info'
    if (/(error|no se pudo|no puedes|ya existe|ya est[aá]|ya hay|bloque|permiso|inv[aá]lid)/i.test(texto)) tipo = 'error'
    else if (/(éxito|exito|guardad|registrad|actualizad|eliminad|agregad|creado|compartido con)/i.test(texto)) tipo = 'ok'
    setAviso({ id: Date.now(), texto, tipo })
    clearTimeout(temporizadorAviso.current)
    temporizadorAviso.current = setTimeout(() => setAviso(null), tipo === 'error' ? 8000 : 4500)
  }

  // Estado para activar o desactivar la vista de SuperAdmin
  const [modoSuperAdminActivo, setModoSuperAdminActivo] = useState(false)

  const [vehiculos, setVehiculos] = useState([])
  const [transacciones, setTransacciones] = useState([])
  const [documentos, setDocumentos] = useState([])
  const [conductores, setConductores] = useState([])
  const [errorConductores, setErrorConductores] = useState('')
  
  // Resumen financiero global (hoy y alertas)
  const [producidoHoy, setProducidoHoy] = useState(0)
  const [gastosHoy, setGastosHoy] = useState(0)
  const [alertasCount, setAlertasCount] = useState(0)
  const [documentosProximosVencer, setDocumentosProximosVencer] = useState([])

  // Lista de vehículos ocultos para el administrador (almacenado localmente)
  const [vehiculosOcultosAdmin, setVehiculosOcultosAdmin] = useState(() => {
    const saved = localStorage.getItem('vehiculosOcultosAdmin')
    return saved ? JSON.parse(saved) : []
  })

  // Estado para Modal Ver Detalle de Vehículo
  const [vehiculoDetalle, setVehiculoDetalle] = useState(null)

  // Estado Modal Edición de Vehículo
  const [editandoVehiculo, setEditandoVehiculo] = useState(null)
  const [editPlaca, setEditPlaca] = useState('')
  const [editMarca, setEditMarca] = useState('')
  const [editModelo, setEditModelo] = useState('')

  // Estado Compartir Vehículo
  const [correoCompartir, setCorreoCompartir] = useState('')
  const [compartiendoState, setCompartiendoState] = useState(false)

  // Estados Perfil de Usuario
  const [perfilNombre, setPerfilNombre] = useState('')
  const [perfilCorreo, setPerfilCorreo] = useState('')
  const [perfilAvatarUrl, setPerfilAvatarUrl] = useState('')
  const [guardandoPerfil, setGuardandoPerfil] = useState(false)

  // Estados formularios
  const [placa, setPlaca] = useState('')
  const [marca, setMarca] = useState('')
  const [modelo, setModelo] = useState('')

  const [nombreConductor, setNombreConductor] = useState('')
  const [telefonoConductor, setTelefonoConductor] = useState('')
  const [turnoConductor, setTurnoConductor] = useState('Día')
  const [vehiculoConductorSel, setVehiculoConductorSel] = useState('')

  // Estado Modal Edición de Conductor
  const [editandoConductor, setEditandoConductor] = useState(null)
  const [editCondNombre, setEditCondNombre] = useState('')
  const [editCondTelefono, setEditCondTelefono] = useState('')
  const [editCondTurno, setEditCondTurno] = useState('Día')
  const [editCondVehiculoId, setEditCondVehiculoId] = useState('')

  // Tarifa diaria con fecha personalizable, Pico y Placa, y Domingo o Festivo
  const [vehiculoSeleccionado, setVehiculoSeleccionado] = useState('')
  const [monto, setMonto] = useState('')
  const [fechaProducido, setFechaProducido] = useState(obtenerFechaColombia())
  const [observaciones, setObservaciones] = useState('')
  const [esPicoYPlaca, setEsPicoYPlaca] = useState(false)
  const [esDomingoFestivo, setEsDomingoFestivo] = useState(false)

  // Estado Modal Edición de Tarifa
  const [editandoProducido, setEditandoProducido] = useState(null)
  const [editProdVehiculoId, setEditProdVehiculoId] = useState('')
  const [editProdMonto, setEditProdMonto] = useState('')
  const [editProdFecha, setEditProdFecha] = useState('')
  const [editProdObs, setEditProdObs] = useState('')
  const [editProdEsPicoYPlaca, setEditProdEsPicoYPlaca] = useState(false)
  const [editProdEsDomingoFestivo, setEditProdEsDomingoFestivo] = useState(false)

  // Gasto / Mantenimiento con fecha personalizable y factura
  const [vehiculoGastoSeleccionado, setVehiculoGastoSeleccionado] = useState('')
  const [montoGasto, setMontoGasto] = useState('')
  const [fechaGasto, setFechaGasto] = useState(obtenerFechaColombia())
  const [categoriaGasto, setCategoriaGasto] = useState('Cambio de Aceite')
  const [obsGasto, setObsGasto] = useState('')
  const [archivoFactura, setArchivoFactura] = useState(null)

  // Estados para Modal de Agregar/Cambiar Factura en registros existentes
  const [modalFacturaItem, setModalFacturaItem] = useState(null)
  const [nuevoArchivoFactura, setNuevoArchivoFactura] = useState(null)
  const [subiendoFacturaModal, setSubiendoFacturaModal] = useState(false)

  // Estado Modal Edición de Mantenimiento / Gasto
  const [editandoGasto, setEditandoGasto] = useState(null)
  const [editVehiculoId, setEditVehiculoId] = useState('')
  const [editMonto, setEditMonto] = useState('')
  const [editFecha, setEditFecha] = useState('')
  const [editCategoria, setEditCategoria] = useState('')
  const [editObs, setEditObs] = useState('')

  // Estado para el Calendario de Tarifas (Año y Mes actual)
  const [fechaCalendario, setFechaCalendario] = useState(new Date())
  const [diaSeleccionadoModal, setDiaSeleccionadoModal] = useState(null)

  // Cálculo por rango de días en el calendario
  const [modoRango, setModoRango] = useState(false)
  const [rangoInicio, setRangoInicio] = useState('')
  const [rangoFin, setRangoFin] = useState('')

  // Estado para seleccionar el vehículo al exportar PDF ('TODOS' o el ID del vehículo)
  const [vehiculoFiltroPDF, setVehiculoFiltroPDF] = useState('TODOS')

  // Filtros para el historial de mantenimientos
  const [filtroMantenimientoTexto, setFiltroMantenimientoTexto] = useState('')
  const [filtroMantenimientoCategoria, setFiltroMantenimientoCategoria] = useState('TODAS')
  const [filtroMantenimientoMes, setFiltroMantenimientoMes] = useState('TODOS')

  // Documento
  const [vehiculoDocSeleccionado, setVehiculoDocSeleccionado] = useState('')
  const [tipoDocumento, setTipoDocumento] = useState('SOAT')
  const [fechaVencimiento, setFechaVencimiento] = useState('')

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session)
      if (session?.user) {
        setPerfilCorreo(session.user.email || '')
        setPerfilNombre(session.user.user_metadata?.full_name || session.user.user_metadata?.name || session.user.email?.split('@')[0] || '')
        setPerfilAvatarUrl(session.user.user_metadata?.avatar_url || session.user.user_metadata?.picture || '')
      }
    })

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session)
      if (session?.user) {
        setPerfilCorreo(session.user.email || '')
        setPerfilNombre(session.user.user_metadata?.full_name || session.user.user_metadata?.name || session.user.email?.split('@')[0] || '')
        setPerfilAvatarUrl(session.user.user_metadata?.avatar_url || session.user.user_metadata?.picture || '')
      }
    })

    return () => subscription.unsubscribe()
  }, [])

  useEffect(() => {
    if (session) {
      obtenerDatos()
    }
  }, [session, modoSuperAdminActivo])

  function toggleDarkMode() {
    const nuevoModo = !darkMode
    setDarkMode(nuevoModo)
    localStorage.setItem('darkMode', nuevoModo)
  }

  const esAdmin = session?.user?.email === CORREO_ADMIN

  async function obtenerDatos() {
    if (!session?.user) return

    const miCorreo = (session.user.email || '').toLowerCase().trim()

    // 1. Obtener vehículos que RLS permite ver en 'vehiculos'
    const { data: vData } = await supabase.from('vehiculos').select('*').order('id', { ascending: false })
    
    // 2. Obtener vehiculos compartidos específicamente buscando por el correo del usuario
    const { data: vCompartidosData } = await supabase
      .from('vehiculos_compartidos')
      .select('vehiculo_id, vehiculos(*)')
      .ilike('correo_invitado', miCorreo)

    const listaVehiculosCompartidos = (vCompartidosData || [])
      .map(item => item.vehiculos)
      .filter(Boolean)
      .map(v => ({ ...v, esCompartidoConmigo: true }))

    // IDs de los taxis que realmente me compartieron (para no mezclar los del modo SuperAdmin)
    const idsCompartidos = new Set(listaVehiculosCompartidos.map(v => v.id))

    // Unificar vehículos en un mapa para no tener duplicados
    const mapaVehiculos = new Map()

    ;(vData || []).forEach(v => {
      mapaVehiculos.set(v.id, {
        ...v,
        esCompartidoConmigo: v.usuario_id !== session.user.id
      })
    })

    listaVehiculosCompartidos.forEach(v => {
      if (!mapaVehiculos.has(v.id)) {
        mapaVehiculos.set(v.id, v)
      } else {
        mapaVehiculos.set(v.id, {
          ...mapaVehiculos.get(v.id),
          esCompartidoConmigo: v.usuario_id !== session.user.id
        })
      }
    })

    const todosLosVehiculos = Array.from(mapaVehiculos.values())
    
    // Filtro corregido: incluye propios, compartidos conmigo, o todos si el SuperAdmin está activo
    const vVisibles = (esAdmin && modoSuperAdminActivo)
      ? todosLosVehiculos.filter(v => !vehiculosOcultosAdmin.includes(v.id))
      : todosLosVehiculos.filter(
          v => (v.usuario_id === session.user.id || (v.esCompartidoConmigo && idsCompartidos.has(v.id))) && !vehiculosOcultosAdmin.includes(v.id)
        )
    
    setVehiculos(vVisibles)

    const idsVehiculosValidos = new Set(vVisibles.map(v => v.id))

    if (vVisibles.length > 0) {
      const conservar = (actual) =>
        vVisibles.some(v => String(v.id) === String(actual)) ? actual : vVisibles[0].id
      setVehiculoSeleccionado(conservar)
      setVehiculoGastoSeleccionado(conservar)
      setVehiculoDocSeleccionado(conservar)
      setVehiculoConductorSel(conservar)
    }

    const { data: cData, error: cError } = await supabase
      .from('conductores')
      .select('*, vehiculos(placa)')
      .order('id', { ascending: false })
    if (cError) console.error('Error cargando conductores:', cError)
    setErrorConductores(cError ? cError.message : '')
    setConductores(cData || [])

    const tData = await traerTodo(() =>
      supabase
        .from('transacciones')
        .select('*, vehiculos(placa)')
        .order('fecha', { ascending: false })
        .order('id', { ascending: false })
    )

    const transaccionesValidas = tData.filter(t => idsVehiculosValidos.has(t.vehiculo_id))
    setTransacciones(transaccionesValidas)

    const { data: dData } = await supabase
      .from('documentos')
      .select('*, vehiculos(placa)')
      .order('fecha_vencimiento', { ascending: true })

    const documentosValidos = (dData || []).filter(d => idsVehiculosValidos.has(d.vehiculo_id))
    setDocumentos(documentosValidos)

    const hoyStr = obtenerFechaColombia()

    const totalProdHoy = transaccionesValidas
      .filter(t => t.fecha === hoyStr && t.tipo_movimiento === 'producido')
      .reduce((acc, curr) => acc + Number(curr.monto), 0)
    setProducidoHoy(totalProdHoy)

    const totalGastHoy = transaccionesValidas
      .filter(t => t.fecha === hoyStr && t.tipo_movimiento === 'gasto')
      .reduce((acc, curr) => acc + Number(curr.monto), 0)
    setGastosHoy(totalGastHoy)

    let alertas = 0
    const docsUrgentes = []

    documentosValidos.forEach(doc => {
      const diffDias = diasHastaVencimiento(doc.fecha_vencimiento)
      if (diffDias <= 15) {
        alertas++
      }
      if (diffDias <= 5) {
        docsUrgentes.push({ ...doc, diasRestantes: diffDias })
      }
    })
    setAlertasCount(alertas)
    setDocumentosProximosVencer(docsUrgentes)
  }

  async function actualizarPerfil(e) {
    e.preventDefault()
    setGuardandoPerfil(true)

    const { data, error } = await supabase.auth.updateUser({
      data: {
        full_name: perfilNombre,
        avatar_url: perfilAvatarUrl
      }
    })

    setGuardandoPerfil(false)

    if (error) {
      avisar('Error al actualizar perfil: ' + error.message)
    } else {
      avisar('¡Perfil actualizado con éxito!')
      if (data.user) setSession({ ...session, user: data.user })
    }
  }

  async function agregarVehiculo(e) {
    e.preventDefault()
    if (!placa) return avisar('Ingresa la placa')

    const { error } = await supabase
      .from('vehiculos')
      .insert([{ placa: placa.toUpperCase(), marca, modelo, estado: 'Activo', usuario_id: session.user.id }])

    if (error) avisar('Error: ' + error.message)
    else {
      setPlaca('')
      setMarca('')
      setModelo('')
      obtenerDatos()
    }
  }

  function abrirEdicionVehiculo(v) {
    setEditandoVehiculo(v)
    setEditPlaca(v.placa)
    setEditMarca(v.marca || '')
    setEditModelo(v.modelo || '')
  }

  async function guardarEdicionVehiculo(e) {
    e.preventDefault()
    if (!editandoVehiculo) return

    const { error } = await supabase
      .from('vehiculos')
      .update({
        placa: editPlaca.toUpperCase(),
        marca: editMarca,
        modelo: editModelo
      })
      .eq('id', editandoVehiculo.id)

    if (error) {
      avisar('Error al actualizar vehículo: ' + error.message)
    } else {
      avisar('¡Características del vehículo actualizadas con éxito!')
      setEditandoVehiculo(null)
      if (vehiculoDetalle && vehiculoDetalle.id === editandoVehiculo.id) {
        setVehiculoDetalle({ ...vehiculoDetalle, placa: editPlaca.toUpperCase(), marca: editMarca, modelo: editModelo })
      }
      obtenerDatos()
    }
  }

  async function compartirVehiculo(e) {
    e.preventDefault()
    if (!correoCompartir.trim()) return avisar('Ingresa el correo del usuario')
    if (!vehiculoDetalle) return

    const correoDestino = correoCompartir.toLowerCase().trim()
    if (correoDestino === (session.user.email || '').toLowerCase().trim()) {
      return avisar('Ese es tu mismo correo. Escribe el de la otra persona.')
    }

    setCompartiendoState(true)

    // Quien compartió inicialmente sigue siendo el dueño; si el taxi me lo compartieron, el dueño es el original
    const { error } = await supabase
      .from('vehiculos_compartidos')
      .insert([{
        vehiculo_id: vehiculoDetalle.id,
        correo_invitado: correoDestino,
        propietario_id: vehiculoDetalle.usuario_id || session.user.id
      }])

    setCompartiendoState(false)

    if (error) {
      if (error.code === '23505') {
        avisar(`Este taxi ya está compartido con ${correoDestino}.`)
      } else {
        avisar('No se pudo compartir. Verifica las políticas RLS en Supabase.\n\nError: ' + error.message)
      }
    } else {
      avisar(`¡Taxi con placa ${vehiculoDetalle.placa} compartido con éxito a ${correoCompartir.toLowerCase().trim()}!`)
      setCorreoCompartir('')
    }
  }

  async function cambiarEstadoVehiculo(id, nuevoEstado) {
    const { error } = await supabase
      .from('vehiculos')
      .update({ estado: nuevoEstado })
      .eq('id', id)

    if (error) avisar('Error actualizando estado: ' + error.message)
    else obtenerDatos()
  }

  async function eliminarVehiculo(v) {
    const esPropietarioDirecto = v.usuario_id === session.user.id
    const miCorreo = (session.user.email || '').toLowerCase().trim()

    // CASO 1: Si es un usuario invitado
    if (!esPropietarioDirecto && !esAdmin) {
      if (!confirm(`¿Deseas eliminar de tu perfil el taxi compartido (${v.placa})?\n\nNota: Esto solo quitará el vehículo de tu cuenta, no afectará al dueño original.`)) return

      const { error } = await supabase
        .from('vehiculos_compartidos')
        .delete()
        .eq('vehiculo_id', v.id)
        .ilike('correo_invitado', miCorreo)

      if (error) {
        avisar('Error al desvincular el taxi compartido: ' + error.message)
      } else {
        avisar(`Taxi ${v.placa} eliminado de tu perfil.`)
        obtenerDatos()
      }
      return
    }

    // CASO 2: MODO SUPERADMIN
    if (esAdmin && !esPropietarioDirecto) {
      const resp = confirm(`MODO ADMINISTRADOR:\n¿Deseas quitar el vehículo ${v.placa} únicamente de tu vista sin afectar los datos del dueño original?`)
      if (resp) {
        const nuevosOcultos = [...vehiculosOcultosAdmin, v.id]
        setVehiculosOcultosAdmin(nuevosOcultos)
        localStorage.setItem('vehiculosOcultosAdmin', JSON.stringify(nuevosOcultos))
        avisar(`Taxi ${v.placa} retirado de tu panel de administración.`)
        obtenerDatos()
      }
      return
    }

    // CASO 3: PROPIETARIO ELIMINA DEFINITIVAMENTE
    if (!confirm(`¿Estás seguro de eliminar permanentemente el taxi con placa ${v.placa}? Esta acción no se puede deshacer.`)) return

    const { error } = await supabase.from('vehiculos').delete().eq('id', v.id)

    if (error) {
      avisar('No se pudo eliminar el vehículo. ' + error.message)
    } else {
      avisar(`Taxi ${v.placa} eliminado por completo.`)
      obtenerDatos()
    }
  }

  async function agregarConductor(e) {
    e.preventDefault()
    if (!nombreConductor) return avisar('Ingresa el nombre del conductor')

    const { error } = await supabase.from('conductores').insert([{
      nombre: nombreConductor,
      telefono: telefonoConductor,
      turno: turnoConductor,
      vehiculo_id: vehiculoConductorSel || null
    }])

    if (error) avisar('Error guardando conductor: ' + error.message)
    else {
      setNombreConductor('')
      setTelefonoConductor('')
      obtenerDatos()
    }
  }

  async function guardarEdicionConductor(e) {
    e.preventDefault()
    if (!editandoConductor) return
    if (!editandoConductor.nombre || !editandoConductor.nombre.trim()) return avisar('Ingresa el nombre del conductor')

    const { data, error } = await supabase
      .from('conductores')
      .update({
        nombre: editandoConductor.nombre.trim(),
        telefono: editandoConductor.telefono || '',
        turno: editandoConductor.turno,
        vehiculo_id: editandoConductor.vehiculo_id || null
      })
      .eq('id', editandoConductor.id)
      .select()

    if (error) avisar('Error actualizando conductor: ' + error.message)
    else if (!data || data.length === 0) avisar('No se pudo guardar: no tienes permiso para modificar este conductor.')
    else {
      setEditandoConductor(null)
      obtenerDatos()
    }
  }

  async function eliminarConductor(c) {
    if (!window.confirm(`¿Eliminar al conductor ${c.nombre}?`)) return

    const { data, error } = await supabase.from('conductores').delete().eq('id', c.id).select()

    if (error) avisar('Error eliminando conductor: ' + error.message)
    else if (!data || data.length === 0) avisar('No se pudo eliminar: no tienes permiso sobre este conductor.')
    else obtenerDatos()
  }

  // Selección de días para el cálculo por rango
  function clickDiaRango(fechaStr) {
    if (!rangoInicio || (rangoInicio && rangoFin)) {
      setRangoInicio(fechaStr)
      setRangoFin('')
      return
    }
    if (fechaStr < rangoInicio) {
      setRangoFin(rangoInicio)
      setRangoInicio(fechaStr)
    } else {
      setRangoFin(fechaStr)
    }
  }

  function limpiarRango() {
    setRangoInicio('')
    setRangoFin('')
  }

  async function registrarProducido(e) {
    e.preventDefault()
    if (!vehiculoSeleccionado) return avisar('Selecciona un taxi')
    if (!esPicoYPlaca && (!monto || Number(monto) < 0)) return avisar('Ingresa un monto válido o selecciona Pico y Placa')

    const { data: existente, error: errConsulta } = await supabase
      .from('transacciones')
      .select('id, monto, observaciones')
      .eq('vehiculo_id', vehiculoSeleccionado)
      .eq('tipo_movimiento', 'producido')
      .eq('fecha', fechaProducido)

    if (errConsulta) {
      avisar('Error verificando duplicados: ' + errConsulta.message)
      return
    }

    const vehiculoObj = vehiculos.find(v => v.id === Number(vehiculoSeleccionado) || v.id === vehiculoSeleccionado)
    const placaTexto = vehiculoObj ? vehiculoObj.placa : 'este taxi'

    if (existente && existente.length > 0) {
      avisar(`ADVERTENCIA: Ya existe un registro para la placa ${placaTexto} en la fecha ${fechaProducido}.\n\nNo se puede registrar doble vez.`)
      return
    }

    let montoFinal = Number(monto)
    let etiquetaObs = ''

    if (esPicoYPlaca) {
      montoFinal = 0
      etiquetaObs = 'Pico y Placa'
    } else if (esDomingoFestivo) {
      etiquetaObs = 'Domingo o Festivo'
    }

    const obsFinal = etiquetaObs 
      ? (observaciones ? `${etiquetaObs} - ${observaciones}` : etiquetaObs) 
      : observaciones

    const { error } = await supabase.from('transacciones').insert([{
      vehiculo_id: vehiculoSeleccionado,
      tipo_movimiento: 'producido',
      monto: montoFinal,
      fecha: fechaProducido,
      estado_pago: 'Pagado',
      observaciones: obsFinal
    }])

    if (error) avisar('Error: ' + error.message)
    else {
      setMonto('')
      setObservaciones('')
      setEsPicoYPlaca(false)
      setEsDomingoFestivo(false)
      obtenerDatos()
      avisar(esPicoYPlaca ? '¡Pico y Placa registrado con éxito!' : '¡Tarifa registrada con éxito!')
    }
  }

  function abrirEdicionProducido(item) {
    setEditandoProducido(item)
    setEditProdVehiculoId(item.vehiculo_id)
    setEditProdMonto(item.monto)
    setEditProdFecha(item.fecha)
    const obsL = (item.observaciones || '').toLowerCase()
    const esPyP = obsL.includes('pico y placa')
    const esDom = obsL.includes('domingo o festivo')
    setEditProdEsPicoYPlaca(esPyP)
    setEditProdEsDomingoFestivo(esDom)
    setEditProdObs(item.observaciones ? item.observaciones.replace(/^Pico y Placa\s*-\s*/i, '').replace(/^Pico y Placa$/i, '').replace(/^Domingo o Festivo\s*-\s*/i, '').replace(/^Domingo o Festivo$/i, '') : '')
  }

  async function guardarEdicionProducido(e) {
    e.preventDefault()
    if (!editandoProducido) return

    let montoFinal = Number(editProdMonto)
    let etiquetaObs = ''

    if (editProdEsPicoYPlaca) {
      montoFinal = 0
      etiquetaObs = 'Pico y Placa'
    } else if (editProdEsDomingoFestivo) {
      etiquetaObs = 'Domingo o Festivo'
    }

    const obsFinal = etiquetaObs 
      ? (editProdObs ? `${etiquetaObs} - ${editProdObs}` : etiquetaObs) 
      : editProdObs

    const { error } = await supabase
      .from('transacciones')
      .update({
        vehiculo_id: editProdVehiculoId,
        monto: montoFinal,
        fecha: editProdFecha,
        observaciones: obsFinal
      })
      .eq('id', editandoProducido.id)

    if (error) {
      avisar('Error al actualizar tarifa: ' + error.message)
    } else {
      avisar('¡Tarifa actualizada correctamente!')
      setEditandoProducido(null)
      setDiaSeleccionadoModal(null)
      obtenerDatos()
    }
  }

  async function eliminarProducido(id, placa) {
    if (!confirm(`¿Estás seguro de eliminar el registro de tarifa para la placa ${placa}?`)) return

    const { error } = await supabase.from('transacciones').delete().eq('id', id)

    if (error) {
      avisar('Error al eliminar tarifa: ' + error.message)
    } else {
      avisar('Registro eliminado correctamente')
      setDiaSeleccionadoModal(null)
      obtenerDatos()
    }
  }

  async function registrarGasto(e) {
    e.preventDefault()
    if (!vehiculoGastoSeleccionado || !montoGasto) return avisar('Selecciona un taxi y el monto')

    let urlFacturaFinal = ''

    if (archivoFactura) {
      const nombreArchivo = `${Date.now()}_${archivoFactura.name.replace(/\s+/g, '_')}`
      const { data: uploadData, error: uploadError } = await supabase.storage
        .from('facturas-mantenimiento')
        .upload(nombreArchivo, archivoFactura)

      if (uploadError) {
        avisar('Error al subir la factura: ' + uploadError.message)
        return
      }

      const { data: publicURLData } = supabase.storage
        .from('facturas-mantenimiento')
        .getPublicUrl(nombreArchivo)

      urlFacturaFinal = publicURLData.publicUrl
    }

    const { error } = await supabase.from('transacciones').insert([{
      vehiculo_id: vehiculoGastoSeleccionado,
      tipo_movimiento: 'gasto',
      categoria_gasto: categoriaGasto,
      monto: Number(montoGasto),
      fecha: fechaGasto,
      observaciones: obsGasto,
      url_factura: urlFacturaFinal
    }])

    if (error) avisar('Error guardando gasto: ' + error.message)
    else {
      setMontoGasto('')
      setObsGasto('')
      setArchivoFactura(null)
      obtenerDatos()
      avisar('¡Mantenimiento y factura guardados con éxito!')
    }
  }

  async function guardarFacturaModal(e) {
    e.preventDefault()
    if (!modalFacturaItem || !nuevoArchivoFactura) return avisar('Selecciona una imagen')

    setSubiendoFacturaModal(true)

    try {
      const nombreArchivo = `${Date.now()}_${nuevoArchivoFactura.name.replace(/\s+/g, '_')}`
      const { error: uploadError } = await supabase.storage
        .from('facturas-mantenimiento')
        .upload(nombreArchivo, nuevoArchivoFactura)

      if (uploadError) {
        avisar('Error al subir la factura: ' + uploadError.message)
        setSubiendoFacturaModal(false)
        return
      }

      const { data: publicURLData } = supabase.storage
        .from('facturas-mantenimiento')
        .getPublicUrl(nombreArchivo)

      const urlFacturaFinal = publicURLData.publicUrl

      const { error } = await supabase
        .from('transacciones')
        .update({ url_factura: urlFacturaFinal })
        .eq('id', modalFacturaItem.id)

      setSubiendoFacturaModal(false)

      if (error) {
        avisar('Error al actualizar la transacción: ' + error.message)
      } else {
        avisar('¡Factura agregada con éxito!')
        setModalFacturaItem(null)
        setNuevoArchivoFactura(null)
        obtenerDatos()
      }
    } catch (err) {
      setSubiendoFacturaModal(false)
      avisar('Ocurrió un error: ' + err.message)
    }
  }

  async function eliminarFotoFactura(id, urlFactura) {
    if (!confirm('¿Deseas eliminar la foto de esta factura?')) return

    try {
      if (urlFactura) {
        const partesUrl = urlFactura.split('/facturas-mantenimiento/')
        if (partesUrl.length > 1) {
          const nombreArchivo = partesUrl[1]
          await supabase.storage.from('facturas-mantenimiento').remove([nombreArchivo])
        }
      }

      const { error } = await supabase
        .from('transacciones')
        .update({ url_factura: null })
        .eq('id', id)

      if (error) {
        avisar('Error al desvincular la foto: ' + error.message)
      } else {
        avisar('Foto de la factura eliminada correctamente')
        obtenerDatos()
      }
    } catch (err) {
      avisar('Ocurrió un error al eliminar la foto: ' + err.message)
    }
  }

  function abrirEdicionMantenimiento(item) {
    setEditandoGasto(item)
    setEditVehiculoId(item.vehiculo_id)
    setEditMonto(item.monto)
    setEditFecha(item.fecha)
    setEditCategoria(item.categoria_gasto === 'Lavado / Otros' ? 'Otros' : (item.categoria_gasto || 'Cambio de Aceite'))
    setEditObs(item.observaciones || '')
  }

  async function guardarEdicionMantenimiento(e) {
    e.preventDefault()
    if (!editandoGasto) return

    const { data, error } = await supabase
      .from('transacciones')
      .update({
        vehiculo_id: editVehiculoId,
        monto: Number(editMonto),
        fecha: editFecha,
        categoria_gasto: editCategoria,
        observaciones: editObs
      })
      .eq('id', editandoGasto.id)
      .select()

    if (error) {
      avisar('Error al actualizar mantenimiento: ' + error.message)
    } else if (!data || data.length === 0) {
      avisar('No se pudo actualizar el registro. Verifica los permisos de Supabase.')
    } else {
      avisar('¡Mantenimiento actualizado correctamente!')
      setEditandoGasto(null)
      obtenerDatos()
    }
  }

  async function eliminarMantenimiento(id) {
    if (!confirm('¿Estás seguro de eliminar este registro de mantenimiento / gasto?')) return

    const { error } = await supabase.from('transacciones').delete().eq('id', id)

    if (error) {
      avisar('Error al eliminar el mantenimiento: ' + error.message)
    } else {
      obtenerDatos()
    }
  }

  async function registrarDocumento(e) {
    e.preventDefault()
    if (!vehiculoDocSeleccionado || !fechaVencimiento) return avisar('Diligencia todos los campos')

    const { data: existente } = await supabase
      .from('documentos')
      .select('id')
      .eq('vehiculo_id', vehiculoDocSeleccionado)
      .eq('tipo_documento', tipoDocumento)

    let error = null

    if (existente && existente.length > 0) {
      const res = await supabase
        .from('documentos')
        .update({ fecha_vencimiento: fechaVencimiento })
        .eq('id', existente[0].id)
      error = res.error
    } else {
      const res = await supabase.from('documentos').insert([{
        vehiculo_id: vehiculoDocSeleccionado,
        tipo_documento: tipoDocumento,
        fecha_vencimiento: fechaVencimiento
      }])
      error = res.error
    }

    if (error) avisar('Error: ' + error.message)
    else {
      setFechaVencimiento('')
      obtenerDatos()
      avisar('¡Documento actualizado correctamente!')
    }
  }

  async function eliminarDocumento(id) {
    if (!confirm('¿Deseas eliminar este registro de documento?')) return

    const { error } = await supabase.from('documentos').delete().eq('id', id)
    if (error) avisar('Error eliminando documento: ' + error.message)
    else obtenerDatos()
  }

  function getEstadoDocumento(fechaStr) {
    const diffDias = diasHastaVencimiento(fechaStr)

    if (diffDias < 0) return { texto: 'Vencido', color: darkMode ? 'bg-red-900/50 text-red-300 border-red-700' : 'bg-red-100 text-red-800 border-red-300' }
    if (diffDias <= 15) return { texto: `Vence en ${diffDias} días`, color: darkMode ? 'bg-yellow-900/50 text-yellow-300 border-yellow-700' : 'bg-yellow-100 text-yellow-800 border-yellow-300' }
    return { texto: 'Al día', color: darkMode ? 'bg-green-900/50 text-green-300 border-green-700' : 'bg-green-100 text-green-800 border-green-300' }
  }

  const mesesDisponibles = Array.from(
    new Set(
      transacciones
        .filter(t => t.fecha)
        .map(t => t.fecha.substring(0, 7))
    )
  ).sort().reverse()

  const nombresMeses = ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre']

  function cambiarMesCalendario(direccion) {
    const nuevaFecha = new Date(fechaCalendario)
    nuevaFecha.setMonth(nuevaFecha.getMonth() + direccion)
    setFechaCalendario(nuevaFecha)
  }

  const añoActualCal = fechaCalendario.getFullYear()
  const mesActualCal = fechaCalendario.getMonth()
  const primerDiaMes = new Date(añoActualCal, mesActualCal, 1).getDay()
  const primerDiaAjustado = primerDiaMes === 0 ? 6 : primerDiaMes - 1
  const totalDiasMes = new Date(añoActualCal, mesActualCal + 1, 0).getDate()

  // Mes seleccionado en el calendario sincronizado con las finanzas
  const mesSeleccionadoStr = `${añoActualCal}-${String(mesActualCal + 1).padStart(2, '0')}`

  const totalProdMesSel = transacciones
    .filter(t => t.fecha && t.fecha.startsWith(mesSeleccionadoStr) && t.tipo_movimiento === 'producido')
    .reduce((acc, curr) => acc + Number(curr.monto), 0)

  const totalGastMesSel = transacciones
    .filter(t => t.fecha && t.fecha.startsWith(mesSeleccionadoStr) && t.tipo_movimiento === 'gasto')
    .reduce((acc, curr) => acc + Number(curr.monto), 0)

  const gananciaNetaMesSel = totalProdMesSel - totalGastMesSel

  // Cálculo de la Ganancia Total del Año en curso (Año actual del sistema)
  const añoEnCursoStr = obtenerFechaColombia().slice(0, 4)
  const totalProdAnio = transacciones
    .filter(t => t.fecha && t.fecha.startsWith(añoEnCursoStr) && t.tipo_movimiento === 'producido')
    .reduce((acc, curr) => acc + Number(curr.monto), 0)
  const totalGastAnio = transacciones
    .filter(t => t.fecha && t.fecha.startsWith(añoEnCursoStr) && t.tipo_movimiento === 'gasto')
    .reduce((acc, curr) => acc + Number(curr.monto), 0)
  const gananciaTotalAnio = totalProdAnio - totalGastAnio

  const producidosPorFechaMap = transacciones
    .filter(t => t.tipo_movimiento === 'producido')
    .reduce((acc, curr) => {
      const f = curr.fecha
      if (!acc[f]) acc[f] = []
      acc[f].push(curr)
      return acc
    }, {})

  const mantenimientosFiltrados = transacciones.filter(t => {
    if (t.tipo_movimiento !== 'gasto') return false

    if (filtroMantenimientoMes !== 'TODOS' && (!t.fecha || !t.fecha.startsWith(filtroMantenimientoMes))) {
      return false
    }

    if (filtroMantenimientoCategoria !== 'TODAS') {
      if (filtroMantenimientoCategoria === 'Otros') {
        if (t.categoria_gasto !== 'Otros' && t.categoria_gasto !== 'Lavado / Otros') return false
      } else if (t.categoria_gasto !== filtroMantenimientoCategoria) {
        return false
      }
    }

    if (filtroMantenimientoTexto.trim() !== '') {
      const query = filtroMantenimientoTexto.toLowerCase()
      const placaStr = (t.vehiculos?.placa || '').toLowerCase()
      const obsStr = (t.observaciones || '').toLowerCase()
      const catStr = (t.categoria_gasto || '').toLowerCase()

      if (!placaStr.includes(query) && !obsStr.includes(query) && !catStr.includes(query)) {
        return false
      }
    }

    return true
  })

  const mantenimientosPorFecha = mantenimientosFiltrados.reduce((acc, curr) => {
    const f = curr.fecha || 'Sin Fecha'
    if (!acc[f]) acc[f] = []
    acc[f].push(curr)
    return acc
  }, {})

  // ----- Cálculo por rango de días (respeta el filtro de taxi de arriba) -----
  const rangoValido = Boolean(modoRango && rangoInicio && rangoFin && rangoInicio <= rangoFin)
  const enRango = (f) => Boolean(f) && f >= rangoInicio && f <= rangoFin
  const pasaFiltroTaxi = (t) => vehiculoFiltroPDF === 'TODOS' || String(t.vehiculo_id) === String(vehiculoFiltroPDF)

  const tarifasRango = rangoValido
    ? transacciones.filter(t => t.tipo_movimiento === 'producido' && enRango(t.fecha) && pasaFiltroTaxi(t))
    : []
  const gastosRango = rangoValido
    ? transacciones.filter(t => t.tipo_movimiento === 'gasto' && enRango(t.fecha) && pasaFiltroTaxi(t))
    : []
  const totalProdRango = tarifasRango.reduce((a, c) => a + Number(c.monto), 0)
  const totalGastRango = gastosRango.reduce((a, c) => a + Number(c.monto), 0)
  const gananciaNetaRango = totalProdRango - totalGastRango
  const diasTrabajadosRango = new Set(tarifasRango.filter(t => Number(t.monto) > 0).map(t => t.fecha)).size
  const diasTotalRango = rangoValido
    ? Math.round((Date.UTC(...rangoFin.split('-').map((n, i) => (i === 1 ? Number(n) - 1 : Number(n)))) - Date.UTC(...rangoInicio.split('-').map((n, i) => (i === 1 ? Number(n) - 1 : Number(n))))) / 86400000) + 1
    : 0
  const etiquetaTaxiRango = vehiculoFiltroPDF === 'TODOS'
    ? 'Toda la flota'
    : `Placa ${vehiculos.find(v => String(v.id) === String(vehiculoFiltroPDF))?.placa || ''}`

  // Conductores: los sin taxi asignado y los de taxis que puedo ver
  const conductoresVisibles = conductores.filter(
    c => !c.vehiculo_id || vehiculos.some(v => String(v.id) === String(c.vehiculo_id))
  )

  // Función para exportar el reporte financiero en PDF (por rango de días o por mes, y opcionalmente por vehículo)
  function exportarReportePDF() {
    const mesTexto = nombresMeses[mesActualCal] || 'Mes'
    const añoTexto = añoActualCal

    // Período: rango elegido en el calendario o, si no hay, el mes que se está viendo
    const periodoTexto = rangoValido
      ? `Del ${formatearFechaCorta(rangoInicio)} al ${formatearFechaCorta(rangoFin)}`
      : `${mesTexto} ${añoTexto}`
    const dentroPeriodo = (f) => (rangoValido ? enRango(f) : f.startsWith(mesSeleccionadoStr))

    // Filtrar transacciones del período y opcionalmente del vehículo seleccionado
    let tarifasMes = transacciones.filter(t => t.tipo_movimiento === 'producido' && t.fecha && dentroPeriodo(t.fecha))
    let gastosMesLista = transacciones.filter(t => t.tipo_movimiento === 'gasto' && t.fecha && dentroPeriodo(t.fecha))

    if (vehiculoFiltroPDF !== 'TODOS') {
      tarifasMes = tarifasMes.filter(t => String(t.vehiculo_id) === String(vehiculoFiltroPDF))
      gastosMesLista = gastosMesLista.filter(g => String(g.vehiculo_id) === String(vehiculoFiltroPDF))
    }

    // Ordenar del primer al último día
    tarifasMes.sort(ordenPorFechaAsc)
    gastosMesLista.sort(ordenPorFechaAsc)

    const totalProd = tarifasMes.reduce((a, c) => a + Number(c.monto), 0)
    const totalGast = gastosMesLista.reduce((a, c) => a + Number(c.monto), 0)
    const gananciaNeta = totalProd - totalGast

    // Obtener subtítulo del vehículo si hay uno seleccionado
    let subtituloVehiculo = 'Todos los vehículos'
    if (vehiculoFiltroPDF !== 'TODOS') {
      const vObj = vehiculos.find(v => String(v.id) === String(vehiculoFiltroPDF))
      if (vObj) subtituloVehiculo = `Taxi Placa: ${vObj.placa}`
    }

    const ventana = window.open('', '_blank')
    if (!ventana) {
      avisar('Tu navegador bloqueó la ventana emergente. Permítela e intenta de nuevo.')
      return
    }
    ventana.document.write(`
      <html>
        <head>
          <title>Reporte Financiero - ${escapeHtml(periodoTexto)}</title>
          <style>
            body { font-family: Arial, sans-serif; padding: 30px; color: #111; }
            .header { text-align: center; border-bottom: 2px solid #eab308; padding-bottom: 15px; margin-bottom: 20px; }
            .header h1 { margin: 0; font-size: 24px; }
            .header p { margin: 5px 0 0; color: #666; font-size: 14px; }
            .summary-box { display: flex; justify-content: space-between; background: #f9fafb; border: 1px solid #e5e7eb; padding: 15px; border-radius: 8px; margin-bottom: 25px; }
            .stat { text-align: center; flex: 1; }
            .stat-title { font-size: 11px; text-transform: uppercase; color: #6b7280; font-weight: bold; }
            .stat-value { font-size: 18px; font-weight: bold; margin-top: 4px; }
            .green { color: #16a34a; }
            .red { color: #dc2626; }
            .blue { color: #2563eb; }
            h3 { margin-top: 30px; border-bottom: 1px solid #e5e7eb; padding-bottom: 5px; font-size: 15px; }
            table { width: 100%; border-collapse: collapse; margin-bottom: 20px; font-size: 12px; }
            th, td { border: 1px solid #e5e7eb; padding: 8px 10px; text-align: left; }
            th { background-color: #f3f4f6; font-weight: bold; }
            .footer { text-align: center; margin-top: 40px; font-size: 11px; color: #9ca3af; }
          </style>
        </head>
        <body>
          <div class="header">
            <h1>Reporte Financiero de Ganancias Netas</h1>
            <p>Período: <strong>${escapeHtml(periodoTexto)}</strong> | Vehículo: <strong>${escapeHtml(subtituloVehiculo)}</strong> | Usuario: ${escapeHtml(usuarioNombre)}</p>
          </div>

          <div class="summary-box">
            <div class="stat">
              <div class="stat-title">Total Tarifas</div>
              <div class="stat-value green">$${totalProd.toLocaleString()}</div>
            </div>
            <div class="stat">
              <div class="stat-title">Total Mantenimientos</div>
              <div class="stat-value red">$${totalGast.toLocaleString()}</div>
            </div>
            <div class="stat">
              <div class="stat-title">Ganancia Neta</div>
              <div class="stat-value blue">$${gananciaNeta.toLocaleString()}</div>
            </div>
          </div>

          <h3>Detalle de Tarifas (Producido) del Período</h3>
          <table>
            <thead>
              <tr>
                <th>Fecha</th>
                <th>Placa</th>
                <th>Observaciones</th>
                <th>Monto</th>
              </tr>
            </thead>
            <tbody>
              ${tarifasMes.length === 0 ? '<tr><td colspan="4" style="text-align:center;">Sin tarifas registradas en este período</td></tr>' : 
                tarifasMes.map(t => `
                  <tr>
                    <td>${t.fecha}</td>
                    <td>${escapeHtml(t.vehiculos?.placa || 'N/A')}</td>
                    <td>${escapeHtml(t.observaciones || 'Tarifa normal')}</td>
                    <td style="color:#16a34a; font-weight:bold;">+$${Number(t.monto).toLocaleString()}</td>
                  </tr>
                `).join('')
              }
            </tbody>
          </table>

          <h3>Detalle de Gastos y Mantenimientos del Período</h3>
          <table>
            <thead>
              <tr>
                <th>Fecha</th>
                <th>Placa</th>
                <th>Categoría</th>
                <th>Observaciones</th>
                <th>Monto</th>
              </tr>
            </thead>
            <tbody>
              ${gastosMesLista.length === 0 ? '<tr><td colspan="5" style="text-align:center;">Sin gastos en este período</td></tr>' : 
                gastosMesLista.map(g => `
                  <tr>
                    <td>${g.fecha}</td>
                    <td>${escapeHtml(g.vehiculos?.placa || 'N/A')}</td>
                    <td>${escapeHtml(g.categoria_gasto || 'Gasto')}</td>
                    <td>${escapeHtml(g.observaciones || '-')}</td>
                    <td style="color:#dc2626; font-weight:bold;">-$${Number(g.monto).toLocaleString()}</td>
                  </tr>
                `).join('')
              }
            </tbody>
          </table>

          <div class="footer">
            Documento generado automáticamente por Gestión de Taxis - ${obtenerFechaColombia()}
          </div>

          <script>
            window.onload = function() { window.print(); }
          </script>
        </body>
      </html>
    `)
    ventana.document.close()
  }

  if (!session) return <Auth />

  const usuarioNombre = perfilNombre || session.user?.user_metadata?.full_name || session.user?.email?.split('@')[0]
  const usuarioAvatar = perfilAvatarUrl || session.user?.user_metadata?.avatar_url || session.user?.user_metadata?.picture

  const bgMain = darkMode ? 'bg-black text-white' : 'bg-[#F2F2F7] text-[#1d1d1f]'
  const bgCard = darkMode ? 'bg-[#1C1C1E] border-[#38383a] text-white' : 'bg-white border-[#E5E5EA] text-[#1d1d1f]'
  const textMuted = darkMode ? 'text-[#98989f]' : 'text-[#6e6e73]'
  const inputClass = darkMode ? 'w-full min-h-[44px] p-2.5 border border-transparent rounded-xl text-sm outline-none focus:ring-2 focus:ring-[#007AFF] bg-[#2C2C2E] text-white' : 'w-full min-h-[44px] p-2.5 border border-transparent rounded-xl text-sm outline-none focus:ring-2 focus:ring-[#007AFF] bg-[#F2F2F7] text-[#1d1d1f]'
  const selectClass = darkMode ? 'w-full min-h-[44px] p-2.5 border border-transparent rounded-xl text-sm outline-none focus:ring-2 focus:ring-[#007AFF] bg-[#2C2C2E] text-white' : 'w-full min-h-[44px] p-2.5 border border-transparent rounded-xl text-sm outline-none focus:ring-2 focus:ring-[#007AFF] bg-[#F2F2F7] text-[#1d1d1f]'
  const rowClass = darkMode ? 'p-3 rounded-xl bg-[#2C2C2E] flex justify-between items-center text-sm' : 'p-3 rounded-xl bg-[#F2F2F7] flex justify-between items-center text-sm'
  const cardApple = darkMode ? 'bg-[#1C1C1E]' : 'bg-white'
  const divisorApple = <div className={`h-px ml-4 ${darkMode ? 'bg-[#38383a]' : 'bg-[#E5E5EA]'}`} />

  const itemsMenu = [
    { id: 'inicio', largo: 'Inicio', corto: 'Inicio', icono: <path d="M3 11l9-8 9 8v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z" /> },
    { id: 'finanzas', largo: 'Movimientos', corto: 'Finanzas', icono: <><rect x="3" y="6" width="18" height="14" rx="2" /><path d="M3 10h18M16 15h2" /></> },
    { id: 'flota', largo: 'Flota y conductores', corto: 'Flota', icono: <path d="M5 16l1.5-5a2 2 0 0 1 1.9-1.4h7.2A2 2 0 0 1 17.5 11L19 16M4 16h16v3H4zM7 19v1.5M17 19v1.5" /> },
    { id: 'documentos', largo: 'Documentos', corto: 'Docs', icono: <path d="M7 3h7l4 4v14H7zM14 3v4h4" /> },
    { id: 'perfil', largo: 'Mi perfil', corto: 'Perfil', icono: <><circle cx="12" cy="8" r="4" /><path d="M4 21c1-4 4-6 8-6s7 2 8 6" /></> },
  ]

  const titulosTab = {
    inicio: { titulo: 'Resumen de hoy', sub: 'Tu flota de un vistazo' },
    finanzas: { titulo: 'Movimientos', sub: 'Tarifas, mantenimientos y calendario' },
    flota: { titulo: 'Flota y conductores', sub: 'Tus taxis y quienes los manejan' },
    documentos: { titulo: 'Documentos y vencimientos', sub: 'SOAT, tecnomecánica y más' },
    perfil: { titulo: 'Mi perfil', sub: 'Tus datos y preferencias' },
  }

  return (
    <div className={`min-h-screen antialiased transition-colors duration-200 md:flex ${bgMain}`} style={{ fontFamily: FUENTE_APPLE }}>
      <style>{CSS_APPLE}</style>

      {/* AVISO TIPO iOS */}
      {aviso && (
        <div key={aviso.id} className="fixed top-3 inset-x-3 z-[60] flex justify-center pointer-events-none">
          <div
            role="status"
            className={`aviso-ios pointer-events-auto w-full max-w-md flex items-start gap-3 px-4 py-3 rounded-2xl shadow-2xl backdrop-blur-xl ${
              darkMode ? 'bg-[#2C2C2E]/95 text-white' : 'bg-white/95 text-[#1d1d1f]'
            }`}
          >
            <span
              className={`w-7 h-7 shrink-0 rounded-full flex items-center justify-center font-bold text-sm ${
                aviso.tipo === 'ok' ? 'bg-[#34C759] text-black' : aviso.tipo === 'error' ? 'bg-[#FF3B30] text-white' : 'bg-[#FF9500] text-black'
              }`}
            >
              {aviso.tipo === 'ok' ? '✓' : aviso.tipo === 'error' ? '!' : 'i'}
            </span>
            <p className="flex-1 min-w-0 pt-0.5 text-sm font-medium whitespace-pre-line break-words">{aviso.texto}</p>
            <button
              onClick={() => setAviso(null)}
              aria-label="Cerrar aviso"
              className={`min-w-[32px] min-h-[32px] text-lg leading-none ${darkMode ? 'text-[#98989f]' : 'text-[#6e6e73]'}`}
            >
              <Icono nombre="cerrar" tam={20} solo />
            </button>
          </div>
        </div>
      )}

      
      {/* MENÚ LATERAL (COMPUTADOR) */}
      <aside className={`hidden md:flex md:flex-col w-60 shrink-0 sticky top-0 h-screen box-border p-3 border-r ${darkMode ? 'bg-[#1C1C1E] border-[#38383a]' : 'bg-[#E8E8ED] border-[#d1d1d6]'}`}>
        <div className={`text-[13px] font-semibold uppercase tracking-wide mx-3 mt-4 mb-3 ${textMuted}`}>
          Gestión de Taxis
        </div>

        <nav className="flex flex-col gap-1">
          {itemsMenu.map((item) => (
            <button
              key={item.id}
              onClick={() => setTab(item.id)}
              className={`min-h-[44px] px-3 rounded-[10px] text-[15px] font-medium text-left transition ${
                tab === item.id
                  ? 'bg-[#007AFF] text-white'
                  : darkMode ? 'text-gray-100 hover:bg-white/10' : 'text-[#1d1d1f] hover:bg-black/5'
              }`}
            >
              {item.largo}
            </button>
          ))}
        </nav>

        <div className="mt-auto">
          <button
            onClick={() => setTab('perfil')}
            className={`flex items-center gap-3 w-full min-h-[48px] px-2 rounded-[10px] text-left transition ${darkMode ? 'hover:bg-white/10' : 'hover:bg-black/5'}`}
          >
            <span className={`w-9 h-9 rounded-full overflow-hidden shrink-0 flex items-center justify-center font-semibold ${darkMode ? 'bg-[#2C2C2E] text-gray-200' : 'bg-[#D1D1D6] text-[#3a3a3c]'}`}>
              {usuarioAvatar ? (
                <img src={usuarioAvatar} alt="Perfil" className="w-full h-full object-cover" />
              ) : (
                (usuarioNombre || 'U').charAt(0).toUpperCase()
              )}
            </span>
            <span className="min-w-0 text-[15px] font-medium truncate">{usuarioNombre}</span>
          </button>
        </div>
      </aside>

      <div className="flex-1 min-w-0 p-3 sm:p-6 md:p-8 pb-28 md:pb-8">

      {/* TÍTULO DE LA PÁGINA */}
      <div className="max-w-6xl mx-auto mb-6 pt-2 flex flex-wrap items-end justify-between gap-3">
        <div className="min-w-0">
          <h1 className="text-[34px] leading-tight font-bold tracking-tight">{titulosTab[tab].titulo}</h1>
          <p className={`text-[15px] ${textMuted}`}>{titulosTab[tab].sub}</p>
        </div>
        <div className="flex items-center gap-3 shrink-0">
          {tab === 'inicio' && (
            <button
              onClick={() => setTab('finanzas')}
              className="min-h-[44px] px-5 rounded-full bg-[#007AFF] hover:bg-[#0A6FE0] text-white text-[15px] font-semibold transition"
            >
              Registrar producido
            </button>
          )}
          <button
            onClick={() => setTab('perfil')}
            aria-label="Mi perfil"
            className={`md:hidden w-11 h-11 rounded-full overflow-hidden flex items-center justify-center font-semibold ${darkMode ? 'bg-[#2C2C2E] text-gray-200' : 'bg-[#E5E5EA] text-[#3a3a3c]'}`}
          >
            {usuarioAvatar ? (
              <img src={usuarioAvatar} alt="" className="w-full h-full object-cover" />
            ) : (
              (usuarioNombre || 'U').charAt(0).toUpperCase()
            )}
          </button>
        </div>
      </div>

      <main key={tab} className="pagina-ios max-w-6xl mx-auto space-y-6">

        {/* 1. PESTAÑA: INICIO / DASHBOARD PRINCIPAL */}
        {tab === 'inicio' && (
          <div className="space-y-6">
            {documentosProximosVencer.length > 0 && (
              <div className="p-4 rounded-xl border bg-red-950/40 border-red-600 shadow-lg space-y-2">
                <div className="flex items-center space-x-2">
                  <span className="text-xl"><Icono nombre="alerta" tam={22} solo /></span>
                  <h3 className="text-sm font-black text-red-300 uppercase tracking-wide">¡Alerta Urgente: Documentos por Vencer!</h3>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
                  {documentosProximosVencer.map(doc => (
                    <div key={doc.id} className="p-2.5 bg-red-900/40 rounded-lg border border-red-700 flex justify-between items-center text-xs">
                      <div>
                        <span className="font-extrabold text-white">Placa: {doc.vehiculos?.placa}</span>
                        <p className="text-red-200">{doc.tipo_documento} (Vence: {doc.fecha_vencimiento})</p>
                      </div>
                      <span className="bg-red-600 text-white font-bold px-2.5 py-1 rounded-full">
                        {doc.diasRestantes < 0 ? '¡Vencido!' : `¡Faltan ${doc.diasRestantes} días!`}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* VISTAS RÁPIDAS (INCLUYENDO GANANCIA TOTAL AÑO) */}
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 sm:gap-4">
              <div className={`p-5 rounded-2xl border ${bgCard}`}>
                <p className={`text-xs font-semibold uppercase ${textMuted}`}>Tarifas Hoy</p>
                <p className="text-lg sm:text-xl font-bold">${producidoHoy.toLocaleString()}</p>
              </div>
              <div className={`p-5 rounded-2xl border ${bgCard}`}>
                <p className={`text-xs font-semibold uppercase ${textMuted}`}>Tarifas Mes Actual</p>
                <p className="text-lg sm:text-xl font-bold text-emerald-500">${totalProdMesSel.toLocaleString()}</p>
              </div>
              <div className={`p-5 rounded-2xl border ${bgCard}`}>
                <p className={`text-xs font-semibold uppercase ${textMuted}`}>Ganancia Neta Mes</p>
                <p className="text-lg sm:text-xl font-bold text-blue-400">${gananciaNetaMesSel.toLocaleString()}</p>
              </div>
              <div className="p-5 rounded-2xl border border-gray-800 bg-[#16181D] text-white">
                <p className="text-xs font-semibold uppercase text-gray-300">Ganancia Total Año</p>
                <p className="text-lg sm:text-xl font-bold text-yellow-400">${gananciaTotalAnio.toLocaleString()}</p>
              </div>
              <div className={`p-5 rounded-2xl border col-span-2 sm:col-span-1 ${bgCard}`}>
                <p className={`text-xs font-semibold uppercase ${textMuted}`}>Alertas Docs</p>
                <p className="text-lg sm:text-xl font-bold text-red-500">{alertasCount}</p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className={`p-6 rounded-2xl shadow-sm ${bgCard}`}>
                <div className="flex justify-between items-center mb-4">
                  <h2 className="text-base font-bold">Mis Taxis ({vehiculos.length})</h2>
                  <button onClick={() => setTab('flota')} className="text-xs text-[#007AFF] font-semibold hover:underline">
                    + Gestionar
                  </button>
                </div>
                {vehiculos.length === 0 ? (
                  <p className={`text-sm ${textMuted}`}>No hay taxis registrados. Ve a "Flota" para agregar uno.</p>
                ) : (
                  <div className="space-y-3">
                    {vehiculos.map((v) => (
                      <div key={v.id} className={rowClass}>
                        <div className="flex items-center space-x-2">
                          <MiniaturaCarro marca={v.marca} modelo={v.modelo} className="w-16 h-8 shrink-0" />
                          <span className="bg-yellow-400 text-gray-950 font-extrabold px-2.5 py-1 rounded text-sm tracking-wider">
                            {v.placa}
                          </span>
                          {v.esCompartidoConmigo && (
                            <span className="bg-blue-900/60 text-blue-300 font-extrabold text-[10px] px-2 py-0.5 rounded border border-blue-700">
                              <Icono nombre="compartir" />Compartido contigo
                            </span>
                          )}
                          <p className={`text-xs mt-1 ${textMuted}`}>{v.marca ? `${v.marca} ${v.modelo || ''}` : 'Taxi activo'}</p>
                        </div>
                        <span className={`text-xs px-2.5 py-1 rounded-full font-semibold ${
                          v.estado === 'Activo' ? 'bg-green-900/50 text-green-300' :
                          v.estado === 'En Taller' ? 'bg-yellow-900/50 text-yellow-300' : 'bg-red-900/50 text-red-300'
                        }`}>
                          {v.estado || 'Activo'}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className={`p-6 rounded-2xl shadow-sm ${bgCard}`}>
                <div className="flex justify-between items-center mb-4">
                  <h2 className="text-base font-bold"><Icono nombre="documento" />Movimientos Recientes</h2>
                  <button onClick={() => setTab('finanzas')} className="text-xs text-[#007AFF] font-semibold hover:underline">
                    + Registrar
                  </button>
                </div>
                {transacciones.length === 0 ? (
                  <p className={`text-sm ${textMuted}`}>No hay movimientos aún.</p>
                ) : (
                  <div className="space-y-3 max-h-60 overflow-y-auto">
                    {transacciones.slice(0, 5).map((t) => (
                      <div key={t.id} className={rowClass}>
                        <div>
                          <span className="font-bold">
                            {t.vehiculos?.placa || 'N/A'} - {t.tipo_movimiento === 'producido' ? 'Tarifa' : (t.categoria_gasto || 'Gasto')}
                          </span>
                          <p className={`text-xs ${textMuted}`}>{t.observaciones || 'Sin detalles'} ({t.fecha})</p>
                        </div>
                        <span className={`font-bold text-sm ${t.tipo_movimiento === 'producido' ? 'text-green-400' : 'text-red-400'}`}>
                          {t.tipo_movimiento === 'producido' ? '+' : '-'}${Number(t.monto).toLocaleString()}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* 2. PESTAÑA: FINANZAS Y MOVIMIENTOS */}
        {tab === 'finanzas' && (
          <div className="space-y-6">
            {/* CONTROLES PARA EXPORTAR PDF */}
            <div className={`p-4 rounded-2xl shadow-sm border flex flex-col sm:flex-row justify-between items-center gap-3 ${bgCard}`}>
              <div className="flex items-center space-x-2 w-full sm:w-auto">
                <span className="text-xs font-bold whitespace-hidden sm:whitespace-nowrap"><Icono nombre="taxi" />Filtrar PDF por Taxi:</span>
                <select
                  value={vehiculoFiltroPDF}
                  onChange={(e) => setVehiculoFiltroPDF(e.target.value)}
                  className={`text-xs font-bold p-2 border rounded-lg outline-none ${selectClass}`}
                >
                  <option value="TODOS">Todos los vehículos (Flota)</option>
                  {vehiculos.map(v => (
                    <option key={v.id} value={v.id}>Placa: {v.placa}</option>
                  ))}
                </select>
              </div>

              <button
                onClick={exportarReportePDF}
                className="w-full sm:w-auto bg-blue-600 hover:bg-blue-700 text-white font-bold px-4 py-2.5 rounded-lg text-xs transition flex items-center justify-center space-x-1.5 shadow"
              >
                <span><Icono nombre="documento" />Exportar Reporte PDF {rangoValido ? 'del Rango' : 'del Mes'}</span>
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className={`p-5 rounded-2xl shadow-sm ${bgCard}`}>
                <h2 className="text-base font-bold mb-3"><Icono nombre="dinero" />Registrar Tarifa Diaria</h2>
                <form onSubmit={registrarProducido} className="space-y-3">
                  <select
                    value={vehiculoSeleccionado}
                    onChange={(e) => setVehiculoSeleccionado(e.target.value)}
                    className={selectClass}
                  >
                    {vehiculos.map((v) => (
                      <option key={v.id} value={v.id} className={darkMode ? 'bg-gray-900 text-gray-100' : ''}>
                        Placa: {v.placa} {v.esCompartidoConmigo ? '(Compartido contigo)' : ''}
                      </option>
                    ))}
                  </select>

                  <div className="grid grid-cols-2 gap-2">
                    <label className={`flex items-center space-x-2 p-2.5 rounded-lg border cursor-pointer transition ${esPicoYPlaca ? 'bg-blue-900/40 border-blue-500 text-blue-300' : (darkMode ? 'bg-gray-800 border-gray-700' : 'bg-gray-50 border-gray-200')}`}>
                      <input
                        type="checkbox"
                        checked={esPicoYPlaca}
                        onChange={(e) => {
                          setEsPicoYPlaca(e.target.checked)
                          if (e.target.checked) {
                            setEsDomingoFestivo(false)
                            setMonto('0')
                          } else {
                            setMonto('')
                          }
                        }}
                        className="w-4 h-4 accent-blue-500 rounded cursor-pointer"
                      />
                      <span className="text-xs font-bold"><Icono nombre="taxi" />Pico y Placa ($0)</span>
                    </label>

                    <label className={`flex items-center space-x-2 p-2.5 rounded-lg border cursor-pointer transition ${esDomingoFestivo ? 'bg-amber-900/40 border-amber-500 text-amber-300' : (darkMode ? 'bg-gray-800 border-gray-700' : 'bg-gray-50 border-gray-200')}`}>
                      <input
                        type="checkbox"
                        checked={esDomingoFestivo}
                        onChange={(e) => {
                          setEsDomingoFestivo(e.target.checked)
                          if (e.target.checked) setEsPicoYPlaca(false)
                        }}
                        className="w-4 h-4 accent-amber-500 rounded cursor-pointer"
                      />
                      <span className="text-xs font-bold"><Icono nombre="sol" />Domingo / Festivo</span>
                    </label>
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <input
                      type="number"
                      placeholder="Monto (ej: 120000)"
                      value={monto}
                      disabled={esPicoYPlaca}
                      onChange={(e) => setMonto(e.target.value)}
                      className={`${inputClass} ${esPicoYPlaca ? 'opacity-50 cursor-not-allowed' : ''}`}
                      required={!esPicoYPlaca}
                    />
                    <input
                      type="date"
                      value={fechaProducido}
                      onChange={(e) => setFechaProducido(e.target.value)}
                      className={inputClass}
                      required
                    />
                  </div>

                  <input
                    type="text"
                    placeholder="Obs: Turno día / Noche"
                    value={observaciones}
                    onChange={(e) => setObservaciones(e.target.value)}
                    className={inputClass}
                  />

                  <button
                    type="submit"
                    className={`w-full font-bold p-2.5 rounded-lg text-sm transition text-white ${esPicoYPlaca ? 'bg-blue-600 hover:bg-blue-700' : (esDomingoFestivo ? 'bg-amber-600 hover:bg-amber-700' : 'bg-green-500 hover:bg-green-600')}`}
                  >
                    Guardar Tarifa
                  </button>
                </form>
              </div>

              <div className={`p-5 rounded-2xl shadow-sm ${bgCard}`}>
                <h2 className="text-base font-bold mb-3"><Icono nombre="herramienta" />Registrar Mantenimiento / Gasto</h2>
                <form onSubmit={registrarGasto} className="space-y-3">
                  <select
                    value={vehiculoGastoSeleccionado}
                    onChange={(e) => setVehiculoGastoSeleccionado(e.target.value)}
                    className={selectClass}
                  >
                    {vehiculos.map((v) => (
                      <option key={v.id} value={v.id} className={darkMode ? 'bg-gray-900 text-gray-100' : ''}>
                        Placa: {v.placa} {v.esCompartidoConmigo ? '(Compartido contigo)' : ''}
                      </option>
                    ))}
                  </select>

                  <select
                    value={categoriaGasto}
                    onChange={(e) => setCategoriaGasto(e.target.value)}
                    className={selectClass}
                  >
                    <option value="Cambio de Aceite" className={darkMode ? 'bg-gray-900 text-gray-100' : ''}>Cambio de Aceite</option>
                    <option value="Repuestos / Piezas" className={darkMode ? 'bg-gray-900 text-gray-100' : ''}>Repuestos / Piezas</option>
                    <option value="Taller / Mano de Obra" className={darkMode ? 'bg-gray-900 text-gray-100' : ''}>Taller / Mano de Obra</option>
                    <option value="Llantas / Frenos" className={darkMode ? 'bg-gray-900 text-gray-100' : ''}>Llantas / Frenos</option>
                    <option value="Otros" className={darkMode ? 'bg-gray-900 text-gray-100' : ''}>Otros</option>
                  </select>

                  <div className="grid grid-cols-2 gap-2">
                    <input
                      type="number"
                      placeholder="Costo (ej: 85000)"
                      value={montoGasto}
                      onChange={(e) => setMontoGasto(e.target.value)}
                      className={inputClass}
                      required
                    />
                    <input
                      type="date"
                      value={fechaGasto}
                      onChange={(e) => setFechaGasto(e.target.value)}
                      className={inputClass}
                      required
                    />
                  </div>

                  <input
                    type="text"
                    placeholder="Obs: Filtro de aceite y lubricante"
                    value={obsGasto}
                    onChange={(e) => setObsGasto(e.target.value)}
                    className={inputClass}
                  />

                  <div className="space-y-1">
                    <label className="block text-xs font-bold text-gray-400"><Icono nombre="camara" />Factura o Recibo (Opcional)</label>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => setArchivoFactura(e.target.files[0])}
                      className={`w-full p-2 border rounded-lg text-xs outline-none ${darkMode ? 'bg-gray-800 border-gray-700 text-gray-300' : 'bg-white border-gray-300'}`}
                    />
                  </div>

                  <button
                    type="submit"
                    className="w-full bg-purple-600 hover:bg-purple-700 text-white font-bold p-2.5 rounded-lg text-sm transition"
                  >
                    Guardar Mantenimiento
                  </button>
                </form>
              </div>
            </div>

            {/* CALENDARIO DE TARIFAS Y RESUMEN DEL MES SELECCIONADO */}
            <div className={`p-6 rounded-2xl shadow-sm ${bgCard}`}>
              <div className="flex flex-col sm:flex-row justify-between items-center mb-6 gap-3">
                <h2 className="text-lg font-bold"><Icono nombre="calendario" />Calendario y Resumen de Tarifas</h2>
                <div className="flex items-center space-x-3">
                  <button
                    onClick={() => cambiarMesCalendario(-1)}
                    className="px-3 py-1.5 rounded-lg bg-gray-800 text-yellow-400 font-bold hover:bg-gray-700 text-xs transition"
                  >
                    ◀ Mes Anterior
                  </button>
                  <span className="font-black text-sm uppercase tracking-wider">
                    {nombresMeses[mesActualCal]} {añoActualCal}
                  </span>
                  <button
                    onClick={() => cambiarMesCalendario(1)}
                    className="px-3 py-1.5 rounded-lg bg-gray-800 text-yellow-400 font-bold hover:bg-gray-700 text-xs transition"
                  >
                    Mes Siguiente ▶
                  </button>
                </div>
              </div>

              {/* RESUMEN FINANCIERO DEL MES (SIN RECUADRO GRIS DE FONDO) */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-6">
                <div className="text-center">
                  <span className={`text-[10px] font-bold uppercase ${textMuted}`}>Total Tarifas ({nombresMeses[mesActualCal]})</span>
                  <p className="text-lg font-black text-green-500">${totalProdMesSel.toLocaleString()}</p>
                </div>
                <div className="text-center">
                  <span className={`text-[10px] font-bold uppercase ${textMuted}`}>Total Mantenimientos</span>
                  <p className="text-lg font-black text-red-500">${totalGastMesSel.toLocaleString()}</p>
                </div>
                <div className="text-center">
                  <span className={`text-[10px] font-bold uppercase ${textMuted}`}>Ganancia Neta del Mes</span>
                  <p className="text-lg font-black text-blue-500">${gananciaNetaMesSel.toLocaleString()}</p>
                </div>
              </div>

              {/* CÁLCULO POR RANGO DE DÍAS */}
              <div className={`mb-6 p-4 rounded-xl border ${darkMode ? 'bg-[#2C2C2E] border-[#38383a]' : 'bg-[#007AFF]/5 border-[#007AFF]/20'}`}>
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h3 className="text-sm font-extrabold"><Icono nombre="regla" />Calcular por rango de días</h3>
                    <p className={`text-xs ${textMuted}`}>
                      {modoRango
                        ? 'Toca el primer día y luego el último día en el calendario, o elige las fechas abajo.'
                        : 'Elige un día inicial y uno final para ver el total de ese período.'}
                    </p>
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={() => setModoRango(!modoRango)}
                      className={`min-h-[44px] px-4 rounded-lg text-xs font-bold transition ${modoRango ? 'bg-[#007AFF] text-white' : 'bg-[#007AFF]/15 text-[#007AFF] hover:bg-[#007AFF]/25'}`}
                    >
                      {modoRango ? 'Salir del modo rango' : 'Activar modo rango'}
                    </button>
                    {(rangoInicio || rangoFin) && (
                      <button
                        onClick={limpiarRango}
                        className="min-h-[44px] px-4 rounded-lg text-xs font-bold bg-gray-700 hover:bg-gray-600 text-gray-100 transition"
                      >
                        Limpiar
                      </button>
                    )}
                  </div>
                </div>

                {modoRango && (
                  <div className="mt-4 space-y-4">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-bold mb-1">Desde</label>
                        <input type="date" value={rangoInicio} onChange={(e) => setRangoInicio(e.target.value)} className={inputClass} />
                      </div>
                      <div>
                        <label className="block text-xs font-bold mb-1">Hasta</label>
                        <input type="date" value={rangoFin} min={rangoInicio || undefined} onChange={(e) => setRangoFin(e.target.value)} className={inputClass} />
                      </div>
                    </div>

                    {rangoInicio && rangoFin && rangoInicio > rangoFin && (
                      <p className="text-xs font-bold text-red-500">La fecha final debe ser igual o posterior a la inicial.</p>
                    )}

                    {rangoValido ? (
                      <div className="space-y-3">
                        <p className={`text-xs ${textMuted}`}>
                          Del <span className="font-bold">{formatearFechaCorta(rangoInicio)}</span> al <span className="font-bold">{formatearFechaCorta(rangoFin)}</span> · {diasTotalRango} día(s) · {etiquetaTaxiRango} (cambia el taxi en "Filtrar PDF por Taxi")
                        </p>
                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-center">
                          <div>
                            <span className={`text-[10px] font-bold uppercase ${textMuted}`}>Total Tarifas</span>
                            <p className="text-lg font-black text-green-500">${totalProdRango.toLocaleString()}</p>
                          </div>
                          <div>
                            <span className={`text-[10px] font-bold uppercase ${textMuted}`}>Mantenimientos</span>
                            <p className="text-lg font-black text-red-500">${totalGastRango.toLocaleString()}</p>
                          </div>
                          <div>
                            <span className={`text-[10px] font-bold uppercase ${textMuted}`}>Ganancia Neta</span>
                            <p className="text-lg font-black text-blue-500">${gananciaNetaRango.toLocaleString()}</p>
                          </div>
                          <div>
                            <span className={`text-[10px] font-bold uppercase ${textMuted}`}>Días trabajados</span>
                            <p className="text-lg font-black">{diasTrabajadosRango} de {diasTotalRango}</p>
                          </div>
                        </div>
                      </div>
                    ) : (
                      <p className={`text-xs ${textMuted}`}>Selecciona el día inicial y el final para ver el resultado.</p>
                    )}
                  </div>
                )}
              </div>

              {/* Leyenda */}
              <div className="flex flex-wrap items-center justify-center gap-4 sm:gap-6 mb-4 text-xs font-semibold">
                <div className="flex items-center space-x-2">
                  <span className="w-3 h-3 rounded-full bg-green-500 inline-block shadow"></span>
                  <span>Trabajado</span>
                </div>
                <div className="flex items-center space-x-2">
                  <span className="w-3 h-3 rounded-full bg-blue-500 inline-block shadow"></span>
                  <span>Pico y Placa</span>
                </div>
                <div className="flex items-center space-x-2">
                  <span className="w-3 h-3 rounded-full bg-gray-500 inline-block shadow"></span>
                  <span>Sin Trabajar / Sin registro</span>
                </div>
              </div>

              {/* Días de la Semana */}
              <div className="grid grid-cols-7 gap-2 text-center mb-2 font-bold text-xs">
                <span className={textMuted}>Lun</span>
                <span className={textMuted}>Mar</span>
                <span className={textMuted}>Mié</span>
                <span className={textMuted}>Jue</span>
                <span className={textMuted}>Vie</span>
                <span className={textMuted}>Sáb</span>
                <span className={textMuted}>Dom</span>
              </div>

              {/* Días del Mes */}
              <div className="grid grid-cols-7 gap-2">
                {Array.from({ length: primerDiaAjustado }).map((_, index) => (
                  <div key={`empty-${index}`} className="h-16 sm:h-20 rounded-xl bg-transparent"></div>
                ))}

                {Array.from({ length: totalDiasMes }).map((_, index) => {
                  const diaNum = index + 1
                  const mesStr = String(mesActualCal + 1).padStart(2, '0')
                  const diaStr = String(diaNum).padStart(2, '0')
                  const fechaStr = `${añoActualCal}-${mesStr}-${diaStr}`

                  const registrosDia = producidosPorFechaMap[fechaStr] || []
                  const totalDia = registrosDia.reduce((a, c) => a + Number(c.monto), 0)
                  
                  const esDiaPicoYPlaca = registrosDia.some(r => (r.observaciones || '').toLowerCase().includes('pico y placa'))

                  const esExtremoRango = modoRango && (fechaStr === rangoInicio || fechaStr === rangoFin)
                  const dentroDelRango = rangoValido && fechaStr >= rangoInicio && fechaStr <= rangoFin

                  const esHoy = fechaStr === obtenerFechaColombia()
                  const puntoColor = totalDia > 0 ? 'bg-[#34C759]' : esDiaPicoYPlaca ? 'bg-[#007AFF]' : 'bg-transparent'
                  const montoCorto = totalDia >= 1000000 ? `$${(totalDia / 1000000).toFixed(1)}M` : `$${Math.round(totalDia / 1000)}k`

                  return (
                    <div
                      key={fechaStr}
                      onClick={() => modoRango
                        ? clickDiaRango(fechaStr)
                        : setDiaSeleccionadoModal({ fecha: fechaStr, registros: registrosDia, total: totalDia, esPicoYPlaca: esDiaPicoYPlaca })}
                      className={`h-16 sm:h-20 pt-1 flex flex-col items-center justify-start gap-0.5 rounded-xl cursor-pointer transition active:scale-95 ${darkMode ? 'hover:bg-white/5' : 'hover:bg-black/5'}`}
                    >
                      <span
                        className={`w-8 h-8 sm:w-9 sm:h-9 rounded-full flex items-center justify-center text-sm sm:text-base ${
                          esExtremoRango ? 'bg-[#007AFF] text-white font-semibold'
                            : dentroDelRango ? 'bg-[#007AFF]/15 text-[#007AFF] font-semibold'
                            : esHoy ? 'text-[#FF3B30] font-bold'
                            : 'font-medium'
                        }`}
                      >
                        {diaNum}
                      </span>
                      <span className={`w-1.5 h-1.5 rounded-full ${puntoColor}`}></span>
                      {totalDia > 0 ? (
                        <span className={`text-[10px] sm:text-xs font-semibold truncate max-w-full ${darkMode ? 'text-[#32D74B]' : 'text-[#1E7A3C]'}`}>
                          <span className="sm:hidden">{montoCorto}</span>
                          <span className="hidden sm:inline">${totalDia.toLocaleString()}</span>
                        </span>
                      ) : esDiaPicoYPlaca ? (
                        <span className="text-[9px] sm:text-[10px] font-semibold text-[#007AFF] truncate max-w-full">Pico y Placa</span>
                      ) : null}
                    </div>
                  )
                })}
              </div>
            </div>

            {/* HISTORIAL DE MANTENIMIENTOS Y REPUESTOS (CON FACTURA) */}
            <div className={`p-6 rounded-2xl shadow-sm ${bgCard}`}>
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 mb-4">
                <div>
                  <h2 className="text-lg font-bold"><Icono nombre="herramienta" />Historial de Mantenimientos y Repuestos</h2>
                  <p className={`text-xs mt-0.5 ${textMuted}`}>Total invertido este mes: <span className="font-black text-red-400">${totalGastMesSel.toLocaleString()}</span></p>
                </div>
                <span className="text-xs text-purple-300 font-bold bg-purple-900/50 px-3 py-1.5 rounded-full border border-purple-700 shadow-sm">
                  Inversión Mes: ${totalGastMesSel.toLocaleString()}
                </span>
              </div>

              <div className={`grid grid-cols-1 sm:grid-cols-3 gap-3 mb-4 p-3 rounded-xl border ${darkMode ? 'bg-gray-800 border-gray-700' : 'bg-purple-50 border-purple-100'}`}>
                <div>
                  <label className="block text-xs font-bold mb-1"><Icono nombre="lupa" />Buscar Nota o Placa</label>
                  <input
                    type="text"
                    placeholder="Ej: pastillas, TEP048..."
                    value={filtroMantenimientoTexto}
                    onChange={(e) => setFiltroMantenimientoTexto(e.target.value)}
                    className={inputClass}
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold mb-1"><Icono nombre="etiqueta" />Categoría</label>
                  <select
                    value={filtroMantenimientoCategoria}
                    onChange={(e) => setFiltroMantenimientoCategoria(e.target.value)}
                    className={selectClass}
                  >
                    <option value="TODAS" className={darkMode ? 'bg-gray-900 text-gray-100' : ''}>Todas las categorías</option>
                    <option value="Cambio de Aceite" className={darkMode ? 'bg-gray-900 text-gray-100' : ''}>Cambio de Aceite</option>
                    <option value="Repuestos / Piezas" className={darkMode ? 'bg-gray-900 text-gray-100' : ''}>Repuestos / Piezas</option>
                    <option value="Taller / Mano de Obra" className={darkMode ? 'bg-gray-900 text-gray-100' : ''}>Taller / Mano de Obra</option>
                    <option value="Llantas / Frenos" className={darkMode ? 'bg-gray-900 text-gray-100' : ''}>Llantas / Frenos</option>
                    <option value="Otros" className={darkMode ? 'bg-gray-900 text-gray-100' : ''}>Otros</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold mb-1"><Icono nombre="calendario" />Mes / Período</label>
                  <select
                    value={filtroMantenimientoMes}
                    onChange={(e) => setFiltroMantenimientoMes(e.target.value)}
                    className={selectClass}
                  >
                    <option value="TODOS" className={darkMode ? 'bg-gray-900 text-gray-100' : ''}>Todos los meses</option>
                    {mesesDisponibles.map((m) => (
                      <option key={m} value={m} className={darkMode ? 'bg-gray-900 text-gray-100' : ''}>Mes: {m}</option>
                    ))}
                  </select>
                </div>
              </div>

              {Object.keys(mantenimientosPorFecha).length === 0 ? (
                <p className={`text-sm py-4 text-center ${textMuted}`}>No hay mantenimientos registrados.</p>
              ) : (
                <div className="space-y-4 max-h-80 overflow-y-auto">
                  {Object.entries(mantenimientosPorFecha).map(([fecha, lista]) => {
                    const totalGastoDia = lista.reduce((a, c) => a + Number(c.monto), 0)
                    return (
                      <div key={fecha} className={`border rounded-xl p-4 ${darkMode ? 'bg-gray-800/60 border-gray-700' : 'bg-purple-50/40'}`}>
                        <div className="flex justify-between items-center border-b border-purple-700 pb-2 mb-3">
                          <span className="font-extrabold text-sm"><Icono nombre="calendario" />Fecha Mantenimiento: {fecha}</span>
                          <span className="bg-purple-900/50 text-purple-300 font-black text-xs sm:text-sm px-3 py-1 rounded-full border border-purple-700">
                            Subtotal: ${totalGastoDia.toLocaleString()}
                          </span>
                        </div>
                        <div className="space-y-2">
                          {lista.map((item) => (
                            <div key={item.id} className={rowClass}>
                              <div className="space-y-1">
                                <div className="flex items-center space-x-2">
                                  <span className="font-bold">Placa: {item.vehiculos?.placa || 'N/A'}</span>
                                  <span className="px-2 py-0.5 text-xs bg-purple-900/50 text-purple-300 font-bold rounded-md border border-purple-700">
                                    {item.categoria_gasto}
                                  </span>
                                </div>
                                <p className={`italic text-xs ${textMuted}`}>{item.observaciones || 'Sin detalles'}</p>

                                <div className="flex items-center space-x-2 pt-1">
                                  {item.url_factura ? (
                                    <>
                                      <a
                                        href={item.url_factura}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="text-xs bg-blue-900/65 hover:bg-blue-800 text-blue-200 px-2.5 py-1 rounded-md font-bold transition flex items-center space-x-1 border border-blue-700 shadow-sm"
                                      >
                                        <span><Icono nombre="imagen" />Ver Factura</span>
                                      </a>
                                      <button
                                        type="button"
                                        onClick={() => eliminarFotoFactura(item.id, item.url_factura)}
                                        className="text-[11px] text-red-300 hover:text-red-100 underline font-semibold transition"
                                        title="Borrar foto de factura"
                                      >
                                        <Icono nombre="papelera" />Quitar foto
                                      </button>
                                    </>
                                  ) : (
                                    <button
                                      type="button"
                                      onClick={() => setModalFacturaItem(item)}
                                      className="text-xs bg-purple-900/60 hover:bg-purple-800 text-purple-200 px-2.5 py-1 rounded-md font-bold transition flex items-center space-x-1 border border-purple-700 shadow-sm"
                                    >
                                      <span><Icono nombre="camara" />Agregar Factura</span>
                                    </button>
                                  )}
                                </div>
                              </div>

                              <div className="flex items-center space-x-2">
                                <span className="font-bold text-red-400">-${Number(item.monto).toLocaleString()}</span>
                                <button aria-label="Editar"
                                  onClick={() => abrirEdicionMantenimiento(item)}
                                  className="inline-flex items-center justify-center min-h-[40px] min-w-[40px] bg-[#007AFF] hover:bg-[#0A6FE0] text-white px-2 py-1 rounded text-xs font-bold transition shadow-sm"
                                >
                                  <Icono nombre="lapiz" tam={18} solo />
                                </button>
                                <button aria-label="Eliminar"
                                  onClick={() => eliminarMantenimiento(item.id)}
                                  className="inline-flex items-center justify-center min-h-[40px] min-w-[40px] bg-[#FF3B30]/15 hover:bg-[#FF3B30]/25 text-[#D70015] px-2 py-1 rounded text-xs font-bold transition"
                                >
                                  <Icono nombre="papelera" tam={18} solo />
                                </button>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )
                  })}
                </div>
              )}
            </div>
          </div>
        )}

        {/* 3. PESTAÑA: FLOTA */}
        {tab === 'flota' && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className={`p-6 rounded-2xl shadow-sm ${bgCard}`}>
                <h2 className="text-lg font-bold mb-4"><Icono nombre="mas" />Agregar Nuevo Taxi</h2>
                <form onSubmit={agregarVehiculo} className="space-y-3">
                  <input
                    type="text"
                    placeholder="Placa (ej: TEP048)"
                    value={placa}
                    onChange={(e) => setPlaca(e.target.value)}
                    className={inputClass + ' uppercase'}
                    required
                  />
                  <div className="grid grid-cols-2 gap-3">
                    <input
                      type="text"
                      placeholder="Marca (ej: Kia)"
                      value={marca}
                      onChange={(e) => setMarca(e.target.value)}
                      className={inputClass}
                    />
                    <input
                      type="text"
                      placeholder="Modelo (ej: 2018)"
                      value={modelo}
                      onChange={(e) => setModelo(e.target.value)}
                      className={inputClass}
                    />
                  </div>
                  <button
                    type="submit"
                    className="w-full bg-[#007AFF] hover:bg-[#0A6FE0] text-white font-bold p-2.5 rounded-lg text-sm transition"
                  >
                    Guardar Taxi
                  </button>
                </form>
              </div>

              <div className={`p-6 rounded-2xl shadow-sm ${bgCard}`}>
                <h2 className="text-lg font-bold mb-4"><Icono nombre="usuario" />Registrar Conductor</h2>
                <form onSubmit={agregarConductor} className="space-y-3">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <input
                      type="text"
                      placeholder="Nombre Completo"
                      value={nombreConductor}
                      onChange={(e) => setNombreConductor(e.target.value)}
                      className={inputClass}
                      required
                    />
                    <input
                      type="text"
                      placeholder="Teléfono / Célular"
                      value={telefonoConductor}
                      onChange={(e) => setTelefonoConductor(e.target.value)}
                      className={inputClass}
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <select
                      value={turnoConductor}
                      onChange={(e) => setTurnoConductor(e.target.value)}
                      className={selectClass}
                    >
                      <option value="Día" className={darkMode ? 'bg-gray-900 text-gray-100' : ''}>Turno Día</option>
                      <option value="Noche" className={darkMode ? 'bg-gray-900 text-gray-100' : ''}>Turno Noche</option>
                      <option value="24 Horas" className={darkMode ? 'bg-gray-900 text-gray-100' : ''}>24 Horas</option>
                    </select>

                    <select
                      value={vehiculoConductorSel}
                      onChange={(e) => setVehiculoConductorSel(e.target.value)}
                      className={selectClass}
                    >
                      <option value="" className={darkMode ? 'bg-gray-900 text-gray-100' : ''}>Sin taxi asignado</option>
                      {vehiculos.map((v) => (
                        <option key={v.id} value={v.id} className={darkMode ? 'bg-gray-900 text-gray-100' : ''}>Asignar a Placa: {v.placa}</option>
                      ))}
                    </select>
                  </div>

                  <button
                    type="submit"
                    className="w-full bg-orange-500 hover:bg-orange-600 text-white font-bold p-2.5 rounded-lg text-sm transition"
                  >
                    Guardar Conductor
                  </button>
                </form>
              </div>
            </div>

            <div className={`p-6 rounded-2xl shadow-sm ${bgCard}`}>
              <h2 className="text-lg font-bold mb-4"><Icono nombre="usuario" />Conductores ({conductoresVisibles.length})</h2>
              {errorConductores && (
                <p className="text-sm font-semibold text-red-500 mb-3">
                  No se pudieron cargar los conductores: {errorConductores}
                </p>
              )}
              {conductoresVisibles.length === 0 ? (
                <p className={`text-sm ${textMuted}`}>Aún no hay conductores registrados.</p>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {conductoresVisibles.map((c) => {
                    const placaConductor = vehiculos.find(v => String(v.id) === String(c.vehiculo_id))?.placa || c.vehiculos?.placa
                    return (
                      <div key={c.id} className={`p-4 border rounded-xl flex justify-between items-center gap-3 ${darkMode ? 'bg-gray-800 border-gray-700' : 'bg-gray-50'}`}>
                        <div className="min-w-0 space-y-1">
                          <p className="font-extrabold truncate">{c.nombre}</p>
                          {c.telefono ? (
                            <a href={`tel:${c.telefono}`} className="text-sm text-blue-500 underline">{c.telefono}</a>
                          ) : (
                            <p className={`text-xs ${textMuted}`}>Sin teléfono</p>
                          )}
                          <div className="flex flex-wrap gap-1.5 pt-1">
                            <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-orange-100 text-orange-800">Turno {c.turno || '-'}</span>
                            {placaConductor ? (
                              <span className="text-xs font-extrabold px-2.5 py-1 rounded bg-yellow-400 text-gray-950 tracking-wider">{placaConductor}</span>
                            ) : (
                              <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-gray-200 text-gray-800">Sin taxi asignado</span>
                            )}
                          </div>
                        </div>
                        <div className="flex flex-col gap-2 shrink-0">
                          <button
                            onClick={() => setEditandoConductor({ ...c, telefono: c.telefono || '', vehiculo_id: c.vehiculo_id ?? '' })}
                            className="min-h-[44px] px-3 rounded-lg text-xs font-bold bg-blue-600 hover:bg-blue-700 text-white transition"
                          >
                            Editar
                          </button>
                          <button
                            onClick={() => eliminarConductor(c)}
                            className="min-h-[44px] px-3 rounded-lg text-xs font-bold bg-red-600 hover:bg-red-700 text-white transition"
                          >
                            Eliminar
                          </button>
                        </div>
                      </div>
                    )
                  })}
                </div>
              )}
            </div>

            <div className={`p-6 rounded-2xl shadow-sm ${bgCard}`}>
              <h2 className="text-lg font-bold mb-4"><Icono nombre="taxi" />Administrar Vehículos ({vehiculos.length})</h2>
              {vehiculos.length === 0 ? (
                <p className={`text-sm ${textMuted}`}>No hay vehículos registrados ni compartidos contigo.</p>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {vehiculos.map((v) => {
                    return (
                      <div key={v.id} className={`p-4 border rounded-2xl flex flex-col sm:flex-row sm:justify-between sm:items-center gap-3 transition hover:border-[#007AFF] ${darkMode ? 'bg-[#2C2C2E] border-transparent' : 'bg-[#F2F2F7] border-transparent'}`}>
                        <div className="cursor-pointer flex items-center gap-3 min-w-0" onClick={() => setVehiculoDetalle(v)}>
                          <MiniaturaCarro marca={v.marca} modelo={v.modelo} className="w-20 h-10 shrink-0" />
                          <div className="space-y-1 min-w-0">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span className="bg-yellow-400 text-gray-950 font-extrabold px-3 py-1 rounded text-sm tracking-wider">
                              {v.placa}
                            </span>
                            {v.esCompartidoConmigo && (
                              <span className="bg-blue-900/70 text-blue-300 font-extrabold text-[10px] px-2 py-0.5 rounded border border-blue-700 shadow-sm">
                                <Icono nombre="compartir" />Compartido contigo
                              </span>
                            )}
                          </div>
                          <p className={`text-xs ${textMuted}`}>{v.marca ? `${v.marca} ${v.modelo || ''}` : 'Taxi sin detalles'}</p>
                          <p className="text-[11px] text-[#007AFF] font-semibold"><Icono nombre="grafica" />Toca para ver reporte financiero<Icono nombre="flecha" tam={12} solo className="ml-0.5" /></p>
                          </div>
                        </div>

                        <div className="flex items-center justify-between sm:justify-end gap-2">
                          <select
                            value={v.estado || 'Activo'}
                            onChange={(e) => cambiarEstadoVehiculo(v.id, e.target.value)}
                            className={`text-xs font-bold p-1.5 border rounded-lg outline-none ${darkMode ? 'bg-gray-900 border-gray-700 text-gray-100' : 'bg-white'}`}
                          >
                            <option value="Activo">Activo</option>
                            <option value="En Taller">En Taller</option>
                            <option value="Inactivo">Inactivo</option>
                          </select>

                          <button
                            onClick={() => abrirEdicionVehiculo(v)}
                            className="inline-flex items-center justify-center min-h-[40px] min-w-[40px] bg-[#007AFF] hover:bg-[#0A6FE0] text-white p-1.5 rounded-lg text-xs font-bold transition shadow-sm"
                            title="Editar vehículo"
                          >
                            <Icono nombre="lapiz" tam={18} solo />
                          </button>

                          <button
                            onClick={() => setVehiculoDetalle(v)}
                            className="inline-flex items-center justify-center min-h-[40px] min-w-[40px] bg-blue-600 hover:bg-blue-700 text-white p-1.5 rounded-lg text-xs font-bold transition shadow-sm"
                            title="Ver detalles y compartir"
                          >
                            <Icono nombre="ojo" tam={18} solo />
                          </button>

                          <button
                            onClick={() => eliminarVehiculo(v)}
                            className="inline-flex items-center justify-center min-h-[40px] min-w-[40px] bg-[#FF3B30]/15 hover:bg-[#FF3B30]/25 text-[#D70015] p-1.5 rounded-lg text-xs font-bold transition"
                            title={v.esCompartidoConmigo ? 'Quitar de mi lista' : 'Eliminar vehículo'}
                          >
                            <Icono nombre="papelera" tam={18} solo />
                          </button>
                        </div>
                      </div>
                    )
                  })}
                </div>
              )}
            </div>
          </div>
        )}

        {/* MODAL EDITAR CARACTERÍSTICAS DEL VEHÍCULO */}
        {editandoConductor && (
          <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-end md:items-center justify-center md:p-4 z-50">
            <div className={`hoja-ios w-full max-w-md p-6 pb-10 md:pb-6 rounded-t-3xl md:rounded-2xl shadow-2xl border max-h-[92vh] overflow-y-auto space-y-4 ${bgCard}`}>
              <div className="flex justify-between items-center border-b pb-3">
                <h3 className="text-base font-extrabold"><Icono nombre="lapiz" />Editar Conductor</h3>
                <button aria-label="Cerrar"
                  onClick={() => setEditandoConductor(null)}
                  className="min-h-[44px] min-w-[44px] text-gray-400 hover:text-gray-100 font-bold text-lg"
                >
                  <Icono nombre="cerrar" tam={20} solo />
                </button>
              </div>

              <form onSubmit={guardarEdicionConductor} className="space-y-3">
                <div>
                  <label className="block text-xs font-bold mb-1">Nombre completo</label>
                  <input
                    type="text"
                    value={editandoConductor.nombre || ''}
                    onChange={(e) => setEditandoConductor({ ...editandoConductor, nombre: e.target.value })}
                    className={inputClass}
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold mb-1">Teléfono / Celular</label>
                  <input
                    type="text"
                    value={editandoConductor.telefono || ''}
                    onChange={(e) => setEditandoConductor({ ...editandoConductor, telefono: e.target.value })}
                    className={inputClass}
                  />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold mb-1">Turno</label>
                    <select
                      value={editandoConductor.turno || 'Día'}
                      onChange={(e) => setEditandoConductor({ ...editandoConductor, turno: e.target.value })}
                      className={selectClass}
                    >
                      <option value="Día">Turno Día</option>
                      <option value="Noche">Turno Noche</option>
                      <option value="24 Horas">24 Horas</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-bold mb-1">Taxi asignado</label>
                    <select
                      value={editandoConductor.vehiculo_id ?? ''}
                      onChange={(e) => setEditandoConductor({ ...editandoConductor, vehiculo_id: e.target.value })}
                      className={selectClass}
                    >
                      <option value="">Sin taxi asignado</option>
                      {vehiculos.map((v) => (
                        <option key={v.id} value={v.id}>Placa: {v.placa}</option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="flex space-x-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setEditandoConductor(null)}
                    className="flex-1 min-h-[44px] bg-gray-700 hover:bg-gray-600 text-gray-200 font-bold p-2.5 rounded-lg text-sm transition"
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    className="flex-1 min-h-[44px] bg-[#007AFF] hover:bg-[#0A6FE0] text-white font-bold p-2.5 rounded-lg text-sm transition"
                  >
                    Guardar Cambios
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {editandoVehiculo && (
          <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-end md:items-center justify-center md:p-4 z-50">
            <div className={`hoja-ios w-full max-w-md p-6 pb-10 md:pb-6 rounded-t-3xl md:rounded-2xl shadow-2xl border max-h-[92vh] overflow-y-auto space-y-4 ${bgCard}`}>
              <div className="flex justify-between items-center border-b pb-3">
                <h3 className="text-base font-extrabold"><Icono nombre="lapiz" />Editar Taxi ({editandoVehiculo.placa})</h3>
                <button aria-label="Cerrar"
                  onClick={() => setEditandoVehiculo(null)}
                  className="inline-flex items-center justify-center min-h-[40px] min-w-[40px] text-gray-400 hover:text-gray-100 font-bold text-lg"
                >
                  <Icono nombre="cerrar" tam={20} solo />
                </button>
              </div>

              <form onSubmit={guardarEdicionVehiculo} className="space-y-3">
                <div>
                  <label className="block text-xs font-bold mb-1">Placa</label>
                  <input
                    type="text"
                    value={editPlaca}
                    onChange={(e) => setEditPlaca(e.target.value)}
                    className={inputClass + ' uppercase'}
                    required
                  />
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-xs font-bold mb-1">Marca</label>
                    <input
                      type="text"
                      value={editMarca}
                      onChange={(e) => setEditMarca(e.target.value)}
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold mb-1">Modelo</label>
                    <input
                      type="text"
                      value={editModelo}
                      onChange={(e) => setEditModelo(e.target.value)}
                      className={inputClass}
                    />
                  </div>
                </div>

                <div className="flex space-x-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setEditandoVehiculo(null)}
                    className="flex-1 bg-gray-700 hover:bg-gray-600 text-gray-200 font-bold p-2.5 rounded-lg text-sm transition"
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    className="flex-1 bg-[#007AFF] hover:bg-[#0A6FE0] text-white font-bold p-2.5 rounded-lg text-sm transition"
                  >
                    Guardar Cambios
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* MODAL DETALLE DE VEHÍCULO Y REPORTE FINANCIERO */}
        {vehiculoDetalle && (
          <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-end md:items-center justify-center md:p-4 z-50">
            <div className={`hoja-ios w-full max-w-lg p-6 pb-10 md:pb-6 rounded-t-3xl md:rounded-2xl shadow-2xl border max-h-[92vh] overflow-y-auto space-y-5 ${bgCard}`}>
              <div className="flex justify-between items-center border-b pb-3">
                <div className="flex items-center space-x-2">
                  <span className="bg-yellow-400 text-gray-950 font-extrabold px-3 py-1 rounded text-base tracking-wider">
                    {vehiculoDetalle.placa}
                  </span>
                  <span className={`text-xs px-2.5 py-1 rounded-full font-bold ${
                    vehiculoDetalle.estado === 'Activo' ? 'bg-green-900/50 text-green-300' : 'bg-yellow-900/50 text-yellow-300'
                  }`}>
                    {vehiculoDetalle.estado || 'Activo'}
                  </span>
                </div>
                <button aria-label="Cerrar"
                  onClick={() => setVehiculoDetalle(null)}
                  className="inline-flex items-center justify-center min-h-[40px] min-w-[40px] text-gray-400 hover:text-gray-100 font-bold text-xl px-2"
                >
                  <Icono nombre="cerrar" tam={20} solo />
                </button>
              </div>

              <div className="flex flex-col items-center gap-1">
                <MiniaturaCarro marca={vehiculoDetalle.marca} modelo={vehiculoDetalle.modelo} className="w-48 h-24" />
                <p className={`text-sm font-semibold ${textMuted}`}>
                  {vehiculoDetalle.marca ? `${vehiculoDetalle.marca} ${vehiculoDetalle.modelo || ''}` : 'Taxi sin detalles'}
                </p>
              </div>

              <div className="p-4 border rounded-xl bg-blue-950/30 border-blue-800 space-y-2">
                <h4 className="text-xs font-extrabold text-blue-300 uppercase tracking-wide"><Icono nombre="compartir" />Compartir este taxi con otro usuario</h4>
                <p className={`text-xs ${textMuted}`}>Ingresa el correo del usuario registrado para darle acceso a ver y gestionar este taxi.</p>
                <form onSubmit={compartirVehiculo} className="flex gap-2 pt-1">
                  <input
                    type="email"
                    placeholder="correo@ejemplo.com"
                    value={correoCompartir}
                    onChange={(e) => setCorreoCompartir(e.target.value)}
                    className={inputClass}
                    required
                  />
                  <button
                    type="submit"
                    disabled={compartiendoState}
                    className="bg-blue-600 hover:bg-blue-700 text-white font-bold px-4 py-2.5 rounded-lg text-xs whitespace-nowrap transition"
                  >
                    {compartiendoState ? 'Enviando...' : 'Compartir'}
                  </button>
                </form>
              </div>

              {(() => {
                const prodVehiculo = transacciones
                  .filter(t => t.vehiculo_id === vehiculoDetalle.id && t.tipo_movimiento === 'producido')
                  .reduce((a, c) => a + Number(c.monto), 0)
                const gastVehiculo = transacciones
                  .filter(t => t.vehiculo_id === vehiculoDetalle.id && t.tipo_movimiento === 'gasto')
                  .reduce((a, c) => a + Number(c.monto), 0)
                const netoVehiculo = prodVehiculo - gastVehiculo

                return (
                  <div className="space-y-3">
                    <h4 className="text-sm font-bold"><Icono nombre="grafica" />Reporte Financiero General</h4>
                    <div className="grid grid-cols-3 gap-2 text-center">
                      <div className="p-3 bg-green-950/30 border border-green-800 rounded-xl">
                        <p className={`text-[10px] font-semibold uppercase ${textMuted}`}>Producido</p>
                        <p className="text-sm sm:text-base font-black text-green-400">${prodVehiculo.toLocaleString()}</p>
                      </div>
                      <div className="p-3 bg-red-950/30 border border-red-800 rounded-xl">
                        <p className={`text-[10px] font-semibold uppercase ${textMuted}`}>Gastos</p>
                        <p className="text-sm sm:text-base font-black text-red-400">${gastVehiculo.toLocaleString()}</p>
                      </div>
                      <div className="p-3 bg-blue-950/30 border border-blue-800 rounded-xl">
                        <p className={`text-[10px] font-semibold uppercase ${textMuted}`}>Ganancia</p>
                        <p className="text-sm sm:text-base font-black text-blue-400">${netoVehiculo.toLocaleString()}</p>
                      </div>
                    </div>
                  </div>
                )
              })()}

              <button
                onClick={() => setVehiculoDetalle(null)}
                className="w-full bg-[#007AFF] hover:bg-[#0A6FE0] text-white font-bold p-2.5 rounded-lg text-sm transition"
              >
                Cerrar
              </button>
            </div>
          </div>
        )}

        {/* MODAL DETALLE DE DÍA DEL CALENDARIO */}
        {diaSeleccionadoModal && (
          <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-end md:items-center justify-center md:p-4 z-50">
            <div className={`hoja-ios w-full max-w-lg p-6 pb-10 md:pb-6 rounded-t-3xl md:rounded-2xl shadow-2xl border max-h-[92vh] overflow-y-auto space-y-4 ${bgCard}`}>
              <div className="flex justify-between items-center border-b pb-3">
                <div>
                  <h3 className="text-base font-black"><Icono nombre="calendario" />Tarifas del {diaSeleccionadoModal.fecha}</h3>
                  <p className={`text-xs ${textMuted}`}>Total producido este día: <span className="text-green-400 font-extrabold">${diaSeleccionadoModal.total.toLocaleString()}</span></p>
                </div>
                <button aria-label="Cerrar"
                  onClick={() => setDiaSeleccionadoModal(null)}
                  className="inline-flex items-center justify-center min-h-[40px] min-w-[40px] text-gray-400 hover:text-gray-100 font-bold text-xl px-2"
                >
                  <Icono nombre="cerrar" tam={20} solo />
                </button>
              </div>

              {diaSeleccionadoModal.registros.length === 0 ? (
                <div className="py-6 text-center space-y-2">
                  <span className="text-3xl"><Icono nombre="vacio" tam={36} solo /></span>
                  <p className={`text-sm ${textMuted}`}>No hay registros de tarifa para este día.</p>
                </div>
              ) : (
                <div className="space-y-2 max-h-60 overflow-y-auto">
                  {diaSeleccionadoModal.registros.map(r => (
                    <div key={r.id} className="p-3 border rounded-xl bg-gray-800/40 border-gray-700 flex justify-between items-center text-xs">
                      <div>
                        <span className="font-extrabold text-sm">{r.vehiculos?.placa || 'Taxi'}</span>
                        <p className={`text-xs ${textMuted}`}>{r.observaciones || 'Tarifa normal'}</p>
                      </div>
                      <div className="flex items-center space-x-2">
                        <span className="font-black text-sm text-green-400">+${Number(r.monto).toLocaleString()}</span>
                        <button aria-label="Editar"
                          onClick={() => abrirEdicionProducido(r)}
                          className="inline-flex items-center justify-center min-h-[40px] min-w-[40px] bg-[#007AFF] hover:bg-[#0A6FE0] text-white p-1.5 rounded-lg font-bold text-xs"
                        >
                          <Icono nombre="lapiz" tam={18} solo />
                        </button>
                        <button aria-label="Eliminar"
                          onClick={() => eliminarProducido(r.id, r.vehiculos?.placa)}
                          className="inline-flex items-center justify-center min-h-[40px] min-w-[40px] bg-[#FF3B30]/15 hover:bg-[#FF3B30]/25 text-[#D70015] p-1.5 rounded-lg font-bold text-xs"
                        >
                          <Icono nombre="papelera" tam={18} solo />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              <button
                onClick={() => setDiaSeleccionadoModal(null)}
                className="w-full bg-[#007AFF] hover:bg-[#0A6FE0] text-white font-bold p-2.5 rounded-lg text-sm transition"
              >
                Cerrar
              </button>
            </div>
          </div>
        )}

        {/* MODAL EDITAR TARIFA */}
        {editandoProducido && (
          <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-end md:items-center justify-center md:p-4 z-50">
            <div className={`hoja-ios w-full max-w-md p-6 pb-10 md:pb-6 rounded-t-3xl md:rounded-2xl shadow-2xl border max-h-[92vh] overflow-y-auto space-y-4 ${bgCard}`}>
              <div className="flex justify-between items-center border-b pb-3">
                <h3 className="text-base font-extrabold"><Icono nombre="lapiz" />Editar Registro de Tarifa</h3>
                <button aria-label="Cerrar"
                  onClick={() => setEditandoProducido(null)}
                  className="inline-flex items-center justify-center min-h-[40px] min-w-[40px] text-gray-400 hover:text-gray-100 font-bold text-lg"
                >
                  <Icono nombre="cerrar" tam={20} solo />
                </button>
              </div>

              <form onSubmit={guardarEdicionProducido} className="space-y-3">
                <div>
                  <label className="block text-xs font-bold mb-1">Vehículo</label>
                  <select
                    value={editProdVehiculoId}
                    onChange={(e) => setEditProdVehiculoId(e.target.value)}
                    className={selectClass}
                  >
                    {vehiculos.map((v) => (
                      <option key={v.id} value={v.id}>Placa: {v.placa}</option>
                    ))}
                  </select>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <label className={`flex items-center space-x-2 p-2.5 rounded-lg border cursor-pointer transition ${editProdEsPicoYPlaca ? 'bg-blue-900/40 border-blue-500 text-blue-300' : 'bg-gray-800 border-gray-700'}`}>
                    <input
                      type="checkbox"
                      checked={editProdEsPicoYPlaca}
                      onChange={(e) => {
                        setEditProdEsPicoYPlaca(e.target.checked)
                        if (e.target.checked) {
                          setEditProdEsDomingoFestivo(false)
                          setEditProdMonto('0')
                        }
                      }}
                      className="w-4 h-4 accent-blue-500 rounded cursor-pointer"
                    />
                    <span className="text-xs font-bold">Pico y Placa ($0)</span>
                  </label>

                  <label className={`flex items-center space-x-2 p-2.5 rounded-lg border cursor-pointer transition ${editProdEsDomingoFestivo ? 'bg-amber-900/40 border-amber-500 text-amber-300' : 'bg-gray-800 border-gray-700'}`}>
                    <input
                      type="checkbox"
                      checked={editProdEsDomingoFestivo}
                      onChange={(e) => {
                        setEditProdEsDomingoFestivo(e.target.checked)
                        if (e.target.checked) setEditProdEsPicoYPlaca(false)
                      }}
                      className="w-4 h-4 accent-amber-500 rounded cursor-pointer"
                    />
                    <span className="text-xs font-bold">Domingo / Festivo</span>
                  </label>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="number"
                    value={editProdMonto}
                    disabled={editProdEsPicoYPlaca}
                    onChange={(e) => setEditProdMonto(e.target.value)}
                    className={inputClass}
                    required={!editProdEsPicoYPlaca}
                  />
                  <input
                    type="date"
                    value={editProdFecha}
                    onChange={(e) => setEditProdFecha(e.target.value)}
                    className={inputClass}
                    required
                  />
                </div>

                <input
                  type="text"
                  placeholder="Observaciones"
                  value={editProdObs}
                  onChange={(e) => setEditProdObs(e.target.value)}
                  className={inputClass}
                />

                <div className="flex space-x-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setEditandoProducido(null)}
                    className="flex-1 bg-gray-700 hover:bg-gray-600 text-gray-200 font-bold p-2.5 rounded-lg text-sm transition"
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    className="flex-1 bg-[#007AFF] hover:bg-[#0A6FE0] text-white font-bold p-2.5 rounded-lg text-sm transition"
                  >
                    Guardar Cambios
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* MODAL EDITAR MANTENIMIENTO */}
        {editandoGasto && (
          <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-end md:items-center justify-center md:p-4 z-50">
            <div className={`hoja-ios w-full max-w-md p-6 pb-10 md:pb-6 rounded-t-3xl md:rounded-2xl shadow-2xl border max-h-[92vh] overflow-y-auto space-y-4 ${bgCard}`}>
              <div className="flex justify-between items-center border-b pb-3">
                <h3 className="text-base font-extrabold"><Icono nombre="lapiz" />Editar Mantenimiento / Gasto</h3>
                <button aria-label="Cerrar"
                  onClick={() => setEditandoGasto(null)}
                  className="inline-flex items-center justify-center min-h-[40px] min-w-[40px] text-gray-400 hover:text-gray-100 font-bold text-lg"
                >
                  <Icono nombre="cerrar" tam={20} solo />
                </button>
              </div>

              <form onSubmit={guardarEdicionMantenimiento} className="space-y-3">
                <div>
                  <label className="block text-xs font-bold mb-1">Vehículo</label>
                  <select
                    value={editVehiculoId}
                    onChange={(e) => setEditVehiculoId(e.target.value)}
                    className={selectClass}
                  >
                    {vehiculos.map((v) => (
                      <option key={v.id} value={v.id}>Placa: {v.placa}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold mb-1">Categoría</label>
                  <select
                    value={editCategoria}
                    onChange={(e) => setEditCategoria(e.target.value)}
                    className={selectClass}
                  >
                    <option value="Cambio de Aceite">Cambio de Aceite</option>
                    <option value="Repuestos / Piezas">Repuestos / Piezas</option>
                    <option value="Taller / Mano de Obra">Taller / Mano de Obra</option>
                    <option value="Llantas / Frenos">Llantas / Frenos</option>
                    <option value="Otros">Otros</option>
                  </select>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-xs font-bold mb-1">Costo ($)</label>
                    <input
                      type="number"
                      value={editMonto}
                      onChange={(e) => setEditMonto(e.target.value)}
                      className={inputClass}
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold mb-1">Fecha</label>
                    <input
                      type="date"
                      value={editFecha}
                      onChange={(e) => setEditFecha(e.target.value)}
                      className={inputClass}
                      required
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold mb-1">Observaciones</label>
                  <input
                    type="text"
                    value={editObs}
                    onChange={(e) => setEditObs(e.target.value)}
                    className={inputClass}
                  />
                </div>

                <div className="flex space-x-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setEditandoGasto(null)}
                    className="flex-1 bg-gray-700 hover:bg-gray-600 text-gray-200 font-bold p-2.5 rounded-lg text-sm transition"
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    className="flex-1 bg-purple-600 hover:bg-purple-700 text-white font-bold p-2.5 rounded-lg text-sm transition"
                  >
                    Guardar Cambios
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* MODAL AGREGAR / SUBIR FACTURA A GASTO EXISTENTE */}
        {modalFacturaItem && (
          <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-end md:items-center justify-center md:p-4 z-50">
            <div className={`hoja-ios w-full max-w-md p-6 pb-10 md:pb-6 rounded-t-3xl md:rounded-2xl shadow-2xl border max-h-[92vh] overflow-y-auto space-y-4 ${bgCard}`}>
              <div className="flex justify-between items-center border-b pb-3">
                <h3 className="text-base font-extrabold"><Icono nombre="camara" />Agregar Factura al Mantenimiento</h3>
                <button aria-label="Cerrar"
                  onClick={() => {
                    setModalFacturaItem(null)
                    setNuevoArchivoFactura(null)
                  }}
                  className="inline-flex items-center justify-center min-h-[40px] min-w-[40px] text-gray-400 hover:text-gray-100 font-bold text-lg"
                >
                  <Icono nombre="cerrar" tam={20} solo />
                </button>
              </div>

              <p className={`text-xs ${textMuted}`}>
                Selecciona la imagen de la factura para asociarla a este gasto de <span className="font-bold text-purple-400">{modalFacturaItem.categoria_gasto}</span> (${Number(modalFacturaItem.monto).toLocaleString()}).
              </p>

              <form onSubmit={guardarFacturaModal} className="space-y-3">
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => setNuevoArchivoFactura(e.target.files[0])}
                  className={`w-full p-2.5 border rounded-lg text-xs outline-none ${darkMode ? 'bg-gray-800 border-gray-700 text-gray-300' : 'bg-white border-gray-300'}`}
                  required
                />

                <div className="flex space-x-2 pt-2">
                  <button
                    type="button"
                    onClick={() => {
                      setModalFacturaItem(null)
                      setNuevoArchivoFactura(null)
                    }}
                    className="flex-1 bg-gray-700 hover:bg-gray-600 text-gray-200 font-bold p-2.5 rounded-lg text-sm transition"
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    disabled={subiendoFacturaModal}
                    className="flex-1 bg-purple-600 hover:bg-purple-700 text-white font-bold p-2.5 rounded-lg text-sm transition"
                  >
                    {subiendoFacturaModal ? 'Subiendo...' : 'Subir y Guardar'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* 4. PESTAÑA: DOCUMENTOS */}
        {tab === 'documentos' && (
          <div className="space-y-6">
            <div className={`p-6 rounded-2xl shadow-sm max-w-xl mx-auto ${bgCard}`}>
              <h2 className="text-lg font-bold mb-1"><Icono nombre="documento" />Actualizar / Registrar Vencimiento Documentos</h2>
              
              <form onSubmit={registrarDocumento} className="space-y-3">
                <select
                  value={vehiculoDocSeleccionado}
                  onChange={(e) => setVehiculoDocSeleccionado(e.target.value)}
                  className={selectClass}
                >
                  {vehiculos.map((v) => (
                    <option key={v.id} value={v.id} className={darkMode ? 'bg-gray-900 text-gray-100' : ''}>Placa: {v.placa}</option>
                  ))}
                </select>

                <select
                  value={tipoDocumento}
                  onChange={(e) => setTipoDocumento(e.target.value)}
                  className={selectClass}
                >
                  <option value="SOAT" className={darkMode ? 'bg-gray-900 text-gray-100' : ''}>SOAT</option>
                  <option value="Tecnomecánica" className={darkMode ? 'bg-gray-900 text-gray-100' : ''}>Tecnomecánica</option>
                  <option value="Póliza Contractual" className={darkMode ? 'bg-gray-900 text-gray-100' : ''}>Póliza Contractual</option>
                  <option value="Tarjeta de Operación" className={darkMode ? 'bg-gray-900 text-gray-100' : ''}>Tarjeta de Operación</option>
                </select>

                <input
                  type="date"
                  value={fechaVencimiento}
                  onChange={(e) => setFechaVencimiento(e.target.value)}
                  className={inputClass}
                  required
                />

                <button
                  type="submit"
                  className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold p-2.5 rounded-lg text-sm transition"
                >
                  Actualizar / Guardar Documento
                </button>
              </form>
            </div>

            <div className={`p-6 rounded-2xl shadow-sm ${bgCard}`}>
              <h2 className="text-lg font-bold mb-4"><Icono nombre="documento" />Estado de Documentos Registrados</h2>
              {documentos.length === 0 ? (
                <p className={`text-sm ${textMuted}`}>No hay documentos registrados.</p>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {documentos.map((d) => {
                    const estado = getEstadoDocumento(d.fecha_vencimiento)
                    return (
                      <div key={d.id} className={rowClass}>
                        <div>
                          <span className="font-bold">
                            {d.vehiculos?.placa || 'N/A'} - {d.tipo_documento}
                          </span>
                          <p className={`text-xs ${textMuted}`}>Vence: {d.fecha_vencimiento}</p>
                        </div>
                        <div className="flex items-center space-x-2">
                          <span className={`text-xs font-bold px-2.5 py-1 rounded-full border ${estado.color}`}>
                            {estado.texto}
                          </span>
                          <button aria-label="Eliminar"
                            onClick={() => eliminarDocumento(d.id)}
                            className="inline-flex items-center justify-center min-h-[40px] min-w-[40px] text-xs bg-[#FF3B30]/15 hover:bg-[#FF3B30]/25 text-[#D70015] p-1.5 rounded-lg transition"
                          >
                            <Icono nombre="papelera" tam={18} solo />
                          </button>
                        </div>
                      </div>
                    )
                  })}
                </div>
              )}
            </div>
          </div>
        )}

        {/* 5. PESTAÑA: PERFIL (estilo cuenta de Apple) */}
        {tab === 'perfil' && (
          <div className="max-w-xl mx-auto space-y-8">
            <div className="text-center">
              <div className={`w-24 h-24 mx-auto mb-3 rounded-full overflow-hidden flex items-center justify-center text-4xl font-semibold ${darkMode ? 'bg-[#2C2C2E] text-gray-200' : 'bg-[#E5E5EA] text-[#3a3a3c]'}`}>
                {usuarioAvatar ? (
                  <img src={usuarioAvatar} alt="Avatar" className="w-full h-full object-cover" />
                ) : (
                  <span>{(usuarioNombre || 'U').charAt(0).toUpperCase()}</span>
                )}
              </div>
              <h2 className="text-2xl font-semibold tracking-tight">{usuarioNombre}</h2>
              <p className={`text-[15px] ${textMuted}`}>{perfilCorreo || session?.user?.email}</p>
              {esAdmin && (
                <span className="inline-block mt-2 text-xs font-semibold px-3 py-1 rounded-full bg-[#007AFF]/15 text-[#007AFF]">
                  Administrador
                </span>
              )}
            </div>

            <form onSubmit={actualizarPerfil} className="space-y-4">
              <div className={`rounded-2xl overflow-hidden ${cardApple}`}>
                <label className="flex items-center gap-3 px-4 min-h-[56px]">
                  <span className="w-24 shrink-0 text-[15px]">Nombre</span>
                  <input
                    type="text"
                    value={perfilNombre}
                    onChange={(e) => setPerfilNombre(e.target.value)}
                    placeholder="Tu nombre"
                    required
                    className="flex-1 min-w-0 bg-transparent text-right text-[15px] outline-none"
                  />
                </label>
                {divisorApple}
                <div className="flex items-center gap-3 px-4 min-h-[56px]">
                  <span className="w-24 shrink-0 text-[15px]">Correo</span>
                  <span className={`flex-1 min-w-0 text-right text-[15px] truncate ${textMuted}`}>
                    {perfilCorreo || session?.user?.email || ''}
                  </span>
                </div>
                {divisorApple}
                <label className="flex items-center gap-3 px-4 min-h-[56px]">
                  <span className="w-24 shrink-0 text-[15px]">Foto (URL)</span>
                  <input
                    type="url"
                    value={perfilAvatarUrl}
                    onChange={(e) => setPerfilAvatarUrl(e.target.value)}
                    placeholder="https://..."
                    className="flex-1 min-w-0 bg-transparent text-right text-[15px] outline-none"
                  />
                </label>
              </div>

              <button
                type="submit"
                disabled={guardandoPerfil}
                className="w-full min-h-[50px] rounded-2xl bg-[#007AFF] hover:bg-[#0A6FE0] text-white font-semibold text-[17px] transition disabled:opacity-60"
              >
                {guardandoPerfil ? 'Guardando...' : 'Guardar cambios'}
              </button>
            </form>

            <section>
              <h3 className={`text-[13px] uppercase tracking-wide px-4 mb-2 ${textMuted}`}>Preferencias</h3>
              <div className={`rounded-2xl overflow-hidden ${cardApple}`}>
                <div className="flex items-center justify-between gap-3 px-4 min-h-[56px]">
                  <p className="text-[15px]">Modo oscuro</p>
                  <InterruptorIOS activo={darkMode} onChange={() => toggleDarkMode()} etiqueta="Modo oscuro" oscuro={darkMode} />
                </div>
                {esAdmin && (
                  <>
                    {divisorApple}
                    <div className="flex items-center justify-between gap-3 px-4 min-h-[56px]">
                      <div>
                        <p className="text-[15px]">Modo administrador</p>
                        <p className={`text-[13px] ${textMuted}`}>Ver todos los taxis del sistema</p>
                      </div>
                      <InterruptorIOS activo={modoSuperAdminActivo} onChange={setModoSuperAdminActivo} etiqueta="Modo administrador" oscuro={darkMode} />
                    </div>
                  </>
                )}
              </div>
            </section>

            <section>
              <div className={`rounded-2xl overflow-hidden ${cardApple}`}>
                <button
                  onClick={() => supabase.auth.signOut()}
                  className="w-full min-h-[50px] text-[17px] font-medium text-[#FF3B30]"
                >
                  Cerrar sesión
                </button>
              </div>
            </section>
          </div>
        )}

      </main>
      </div>

      {/* BARRA INFERIOR (CELULAR) */}
      <nav
        className={`md:hidden fixed bottom-0 inset-x-0 z-40 flex border-t px-1 pt-1.5 backdrop-blur-xl ${darkMode ? 'bg-[#1C1C1E]/90 border-[#38383a]' : 'bg-[#F9F9F9]/90 border-[#d1d1d6]'}`}
        style={{ paddingBottom: 'max(0.5rem, env(safe-area-inset-bottom))' }}
      >
        {itemsMenu.map((item) => (
          <button
            key={item.id}
            onClick={() => setTab(item.id)}
            className={`flex-1 min-h-[52px] flex flex-col items-center justify-center gap-0.5 text-[11px] font-medium transition ${
              tab === item.id ? 'text-[#007AFF]' : darkMode ? 'text-[#98989f]' : 'text-[#6e6e73]'
            }`}
          >
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              {item.icono}
            </svg>
            {item.corto}
          </button>
        ))}
      </nav>
    </div>
  )
}
