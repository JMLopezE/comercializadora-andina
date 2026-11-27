export const initialAdminProfile = {
  fullName: 'Administrador Andina',
  email: 'administrador@andina.example',
  phone: '+57 300 000 0000',
  role: 'Administrador',
  department: 'Operaciones',
  location: 'Bogotá, Colombia (UTC-5)',
  lastAccess: 'Hoy, 8:42 a. m.',
};

export const dashboardMetrics = [
  { label: 'Productos activos', value: '120', note: 'en catálogo', trend: '+12 este mes', accent: 'mint' },
  { label: 'Pedidos pendientes', value: '15', note: 'por gestionar', trend: '4 requieren atención', accent: 'amber' },
  { label: 'Inventario bajo', value: '8', note: 'productos', trend: 'Revisar existencias', accent: 'rose' },
  { label: 'Ventas del mes', value: '$18,4 M', note: 'COP', trend: '+8,2% vs. mes anterior', accent: 'blue' },
];

export const productMetrics = [
  { label: 'Total de productos', value: '120', note: 'en catálogo', trend: 'Catálogo activo', accent: 'mint' },
  { label: 'Stock saludable', value: '112', note: 'productos', trend: '93% del inventario', accent: 'blue' },
  { label: 'Necesitan reposición', value: '8', note: 'productos', trend: 'Atención recomendada', accent: 'rose' },
];

export const orderMetrics = [
  { label: 'Todos los pedidos', value: '48', note: 'este mes', trend: '+6 esta semana', accent: 'blue' },
  { label: 'Por gestionar', value: '15', note: 'pedidos', trend: '4 esperan confirmación', accent: 'amber' },
  { label: 'Completados', value: '33', note: 'pedidos', trend: '69% del total', accent: 'mint' },
];

export const monthlySalesSummary = {
  total: '$18,4 M',
  label: 'ventas totales',
};

export const reportMetrics = [
  { label: 'Ventas del mes', value: monthlySalesSummary.total, note: 'COP', trend: '+8,2% vs. mes anterior', accent: 'mint' },
  { label: 'Pedidos recibidos', value: '48', note: 'en total', trend: '+6 frente a octubre', accent: 'blue' },
  { label: 'Promedio por pedido', value: '$383 mil', note: 'COP', trend: 'En el período actual', accent: 'amber' },
];

export const weeklySalesSummary = {
  total: '$20,3 M',
  trend: '12,5%',
  comparison: 'frente a la semana pasada',
};

export const orders = [
  { id: '#CA-2048', customer: 'Distribuciones La 14', date: 'Hoy, 10:42', amount: '$1.280.000', status: 'En proceso' },
  { id: '#CA-2047', customer: 'Mercado San Miguel', date: 'Hoy, 09:18', amount: '$845.500', status: 'Pendiente' },
  { id: '#CA-2046', customer: 'Abarrotes El Parque', date: 'Ayer, 16:35', amount: '$2.140.000', status: 'Completado' },
  { id: '#CA-2045', customer: 'Comercializadora Norte', date: 'Ayer, 14:12', amount: '$675.000', status: 'Completado' },
];

export const products = [
  { name: 'Arroz premium', category: 'Granos', sku: 'GRA-001', stock: 48, price: '$4.200', status: 'Disponible' },
  { name: 'Aceite vegetal 900 ml', category: 'Aceites', sku: 'ACE-014', stock: 8, price: '$8.900', status: 'Stock bajo' },
  { name: 'Azúcar refinada 1 kg', category: 'Despensa', sku: 'DES-023', stock: 32, price: '$3.800', status: 'Disponible' },
  { name: 'Café molido 500 g', category: 'Bebidas', sku: 'BEB-008', stock: 5, price: '$18.500', status: 'Stock bajo' },
  { name: 'Fríjol rojo 1 kg', category: 'Granos', sku: 'GRA-017', stock: 27, price: '$7.600', status: 'Disponible' },
];

export const sales = [
  { day: 'Lun', height: 42, amount: '$1,8 M' },
  { day: 'Mar', height: 68, amount: '$2,9 M' },
  { day: 'Mié', height: 53, amount: '$2,3 M' },
  { day: 'Jue', height: 82, amount: '$3,5 M' },
  { day: 'Vie', height: 61, amount: '$2,6 M' },
  { day: 'Sáb', height: 96, amount: '$4,1 M' },
  { day: 'Dom', height: 72, amount: '$3,1 M' },
];

export const pendingActivities = [
  { icon: '!', tone: 'amber', title: 'Reponer inventario', description: '8 productos están por debajo del mínimo.' },
  { icon: '↗', tone: 'blue', title: 'Confirmar pedidos', description: '4 pedidos esperan confirmación.' },
  { icon: '✓', tone: 'mint', title: 'Despachos del día', description: '6 pedidos listos para salir.' },
];

export const salesCategories = [
  { name: 'Granos', percentage: 38, className: 'segment-grains' },
  { name: 'Despensa', percentage: 27, className: 'segment-pantry' },
  { name: 'Bebidas', percentage: 21, className: 'segment-drinks' },
  { name: 'Otros', percentage: 14, className: 'segment-other' },
];
