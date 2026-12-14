/**
 * Validación del RUT chileno (formato y dígito verificador, módulo 11) y de la contraseña.
 *
 * Es una validación de la interfaz: da un aviso claro y evita enviar a Supabase algo que no es un RUT.
 * No es la barrera de seguridad: cualquiera puede llamar a la API sin pasar por este formulario.
 * La seguridad está en el servidor: Supabase Auth (consultas parametrizadas y límite de intentos)
 * y las políticas RLS de la base de datos.
 */

// 12.345.678-9 → 12 caracteres
export const RUT_LARGO_MAX = 12;
// bcrypt (Supabase Auth) solo considera los primeros 72 bytes
export const CLAVE_LARGO_MAX = 72;

// Mientras se escribe: deja solo dígitos y una K final, y le da formato 12.345.678-9
export function formatearRut(entrada: string): string {
  const limpio = entrada.toUpperCase().replace(/[^0-9K]/g, '');
  const v = (limpio.slice(0, -1).replace(/K/g, '') + limpio.slice(-1)).slice(0, 9);
  if (v.length < 2) return v;
  const cuerpo = v.slice(0, -1);
  return `${cuerpo.replace(/\B(?=(\d{3})+(?!\d))/g, '.')}-${v.slice(-1)}`;
}

export function digitoVerificador(cuerpo: string): string {
  let suma = 0;
  let mult = 2;
  for (let i = cuerpo.length - 1; i >= 0; i--) {
    suma += Number(cuerpo[i]) * mult;
    mult = mult === 7 ? 2 : mult + 1;
  }
  const r = 11 - (suma % 11);
  return r === 11 ? '0' : r === 10 ? 'K' : String(r);
}

// Devuelve el mensaje de error, o null si el RUT es válido
export function validarRut(rut: string): string | null {
  const v = rut.toUpperCase().replace(/[.\-\s]/g, '');
  if (!v) return 'Ingresa tu RUT.';
  if (!/^\d{7,8}[\dK]$/.test(v)) return 'Ingresa un RUT completo con dígito verificador (ej: 21.849.201-0).';
  if (digitoVerificador(v.slice(0, -1)) !== v.slice(-1)) return 'El RUT no es válido: revisa el dígito verificador.';
  return null;
}

export function validarClave(clave: string): string | null {
  if (!clave) return 'Ingresa tu contraseña.';
  if (clave.length > CLAVE_LARGO_MAX) return `La contraseña no puede tener más de ${CLAVE_LARGO_MAX} caracteres.`;
  return null;
}
