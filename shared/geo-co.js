/* Municipios por departamento del demo (fuente única: registro público y registro de deportista). */
export const MUNICIPIOS = {
  'Arauca': ['Arauca', 'Arauquita', 'Cravo Norte', 'Fortul', 'Puerto Rondón', 'Saravena', 'Tame'],
  'Antioquia': ['Medellín', 'Bello', 'Itagüí', 'Envigado', 'Rionegro', 'Apartadó'], 'Atlántico': ['Barranquilla', 'Soledad', 'Malambo', 'Puerto Colombia'],
  'Bogotá D.C.': ['Bogotá'], 'Bolívar': ['Cartagena', 'Magangué', 'Turbaco'], 'Boyacá': ['Tunja', 'Duitama', 'Sogamoso'], 'Caldas': ['Manizales', 'La Dorada', 'Chinchiná'],
  'Cundinamarca': ['Soacha', 'Facatativá', 'Zipaquirá', 'Chía', 'Girardot', 'Fusagasugá'], 'Meta': ['Villavicencio', 'Acacías', 'Granada'], 'Nariño': ['Pasto', 'Tumaco', 'Ipiales'],
  'Risaralda': ['Pereira', 'Dosquebradas', 'Santa Rosa de Cabal'], 'Santander': ['Bucaramanga', 'Floridablanca', 'Girón', 'Barrancabermeja'], 'Tolima': ['Ibagué', 'Espinal', 'Melgar'],
  'Valle del Cauca': ['Cali', 'Buenaventura', 'Palmira', 'Tuluá', 'Cartago', 'Buga', 'Jamundí']
};
export const DEPTOS = Object.keys(MUNICIPIOS).sort((a, b) => a.localeCompare(b, 'es'));
