import { describe, it, expect } from 'vitest'
import { renderToStaticMarkup } from 'react-dom/server'
import { formatDescription } from './text'
import type React from 'react'

const render = (text: string) => renderToStaticMarkup(<>{formatDescription(text)}</>)

describe('formatDescription — formateo seguro de texto plano', () => {
  it('retorna vacío para inputs vacíos o nulos', () => {
    expect(formatDescription(null)).toEqual([])
    expect(formatDescription(undefined)).toEqual([])
    expect(formatDescription('')).toEqual([])
  })

  it('pasa texto plano común sin modificaciones especiales', () => {
    expect(render('Texto común y corriente')).toBe('Texto común y corriente')
    expect(render('<script>alert(1)</script>')).toBe('&lt;script&gt;alert(1)&lt;/script&gt;')
  })

  it('procesa texto en negrita y lo envuelve en strong', () => {
    expect(render('Texto **importante** aquí')).toMatch(/^Texto <strong[^>]*>importante<\/strong> aquí$/)
  })

  it('procesa enlaces y los vuelve clickeables', () => {
    const nodes = formatDescription('Visita https://google.com para buscar cosas')
    // El enlace debe ser un elemento HTML a con href
    // El split genera 3 partes: 'Visita ', la URL, y ' para buscar cosas'
    expect(nodes.length).toBe(3)
    const linkNode = nodes[1] as React.ReactElement<{ href: string; target: string }>
    expect(linkNode.type).toBe('a')
    expect(linkNode.props.href).toBe('https://google.com')
    expect(linkNode.props.target).toBe('_blank')
  })

  it('procesa saltos de línea e inserta br', () => {
    expect(render('Línea 1\nLínea 2')).toBe('Línea 1<br/>Línea 2')
    expect(render('**a\nb**')).toMatch(/^<strong[^>]*>a<br\/>b<\/strong>$/)
  })
})
