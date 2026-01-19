# Grey's Anatomy - Calculadora de Tiempo

Una landing page simple en Next.js que te muestra cuánto tiempo de tu vida has invertido viendo Grey's Anatomy.

## Características

- Consulta automática a la API de TVMaze
- Cálculo preciso del tiempo total en días, horas y minutos
- Información completa de la serie (temporadas, episodios, fechas)
- Diseño moderno y responsivo con Tailwind CSS
- Interfaz completamente en español

## Tecnologías

- Next.js 16
- React 19
- TypeScript
- Tailwind CSS
- TVMaze API

## Instalación

```bash
# Clonar el repositorio
cd greys-anatomy-time

# Instalar dependencias
npm install

# Iniciar servidor de desarrollo
npm run dev
```

Abre [http://localhost:3000](http://localhost:3000) en tu navegador.

## API Utilizada

Este proyecto utiliza la [TVMaze API](https://www.tvmaze.com/api), una API pública gratuita que proporciona información detallada sobre series de televisión, episodios y más.

## Cómo funciona

1. Al hacer clic en "Calcular Tiempo Invertido", la aplicación consulta dos endpoints:
   - `https://api.tvmaze.com/shows/67` - Información general de Grey's Anatomy
   - `https://api.tvmaze.com/shows/67/episodes` - Lista completa de episodios

2. Suma el tiempo de duración (runtime) de todos los episodios

3. Convierte el total de minutos en días, horas y minutos

4. Muestra los resultados con estadísticas detalladas

## Personalización

Para usar esta aplicación con otras series, simplemente cambia el ID de la serie en las URLs de la API. Puedes encontrar el ID de cualquier serie buscándola en [TVMaze](https://www.tvmaze.com/).

## Despliegue

La forma más fácil de desplegar esta aplicación es usando [Vercel](https://vercel.com):

```bash
npm run build
```

## Licencia

MIT
