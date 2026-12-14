import type { Article } from './index'

export const es: Article = {
  breadcrumb: 'Estás aquí',
  home: {
    metaTitle: 'Calculadora de análisis numérico – ecuaciones con gráfica',
    metaDescription:
      'Herramienta gratuita de análisis numérico: todas las soluciones reales de una ecuación de grado 4 o menor en una gráfica, con Newton-Raphson, secante, bisección y falsa posición.',
    usage: {
      title: 'Cómo escribir una ecuación',
      paragraphs: ['Escribe la ecuación como lo harías a mano. La gráfica y las soluciones cambian mientras escribes, sin botón de calcular.'],
      list: [
        'Escribe las potencias como x^4. También puedes usar decimales con punto y fracciones como 1/2.',
        'Las expresiones entre paréntesis, como (x − 1)²(x + 2) = 0, se desarrollan automáticamente.',
        'Puede haber términos en ambos lados, como en x³ = 2x + 1. Si no hay signo igual, se supone = 0.',
      ],
    },
  },
  methods: {
    menu: 'Métodos',
    title: 'Cómo se resuelven las ecuaciones',
    metaTitle: 'Análisis numérico – Newton, secante, bisección y falsa posición',
    metaDescription:
      'Cómo el análisis numérico encuentra todas las soluciones reales de una ecuación: principio, fórmula y límites de Newton-Raphson, secante, bisección y falsa posición.',
    intro: {
      title: '¿Qué es el análisis numérico?',
      paragraphs: [
        'El análisis numérico estudia los métodos que obtienen una aproximación suficientemente buena repitiendo cálculos, en lugar de transformar una fórmula para hallar la respuesta exacta. Se usa para resolver ecuaciones y también para calcular integrales y ecuaciones diferenciales.',
        'Por ejemplo, √2, solución de x² = 2, no se puede escribir por completo con decimales. Pero, partiendo de 1, cuatro pasos del método de Newton-Raphson dan un valor correcto hasta el séptimo decimal. Esta herramienta resuelve las ecuaciones de la misma manera.',
      ],
    },
    sections: [
      {
        title: 'Cómo se encuentran todas las soluciones reales',
        paragraphs: [
          'Las soluciones reales de una ecuación son las coordenadas x de los puntos donde la gráfica de f(x) toca o corta el eje x. La herramienta busca primero dónde la derivada f′(x) vale cero, es decir, todos los lugares donde la gráfica puede cambiar de dirección.',
          'Entre dos de estos puntos vecinos, la gráfica solo sube o solo baja. Por eso cada intervalo contiene como máximo una solución, y al revisarlos todos se encuentran todas las soluciones reales, sea cual sea el valor inicial.',
        ],
      },
      {
        title: 'El método de Newton-Raphson',
        paragraphs: [
          'Se traza la tangente a la gráfica en el punto actual y se toma como siguiente valor el punto donde corta el eje x. Se repite hasta que el valor casi no cambia.',
          'Cerca de una solución simple converge muy rápido. Si la tangente es casi horizontal, el valor puede alejarse mucho, y según el valor inicial se puede llegar a otra solución o a ninguna. En la calculadora, haz clic en la gráfica para cambiar el valor inicial y ver la diferencia.',
        ],
        formula: 'newton',
      },
      {
        title: 'El método de la secante',
        paragraphs: [
          'Se traza una recta por dos puntos de la gráfica y se toma como siguiente valor el punto donde corta el eje x. Se repite con los dos puntos más recientes.',
          'Sustituye la tangente de Newton-Raphson por una recta que pasa por dos puntos, así que no necesita derivadas. Suele tardar algunos pasos más que Newton-Raphson y menos que la bisección, pero no mantiene la solución dentro de un intervalo, por lo que puede no converger según los valores iniciales.',
        ],
        formula: 'secant',
      },
      {
        title: 'El método de bisección',
        paragraphs: [
          'Se parte de un intervalo donde f(a) y f(b) tienen signos opuestos y se divide por la mitad una y otra vez. Se comprueba el signo en el punto medio y se conserva la mitad que contiene la solución.',
          'Es más lento que Newton-Raphson, pero en una función continua con signos opuestos en los extremos siempre se acerca a una solución. No sirve cuando la gráfica toca el eje x sin cruzarlo.',
        ],
        formula: 'bisection',
      },
      {
        title: 'El método de la falsa posición',
        paragraphs: [
          'Como la bisección, parte de un intervalo donde f(a) y f(b) tienen signos opuestos. En lugar del punto medio, divide el intervalo donde la recta que une los dos extremos corta el eje x y conserva la parte que contiene la solución.',
          'La solución siempre queda dentro del intervalo y suele ser más rápido que la bisección. Pero si la gráfica se curva mucho hacia un lado, un extremo puede apenas moverse y el método resulta más lento que la bisección.',
        ],
        formula: 'falsePosition',
      },
    ],
  },
  faq: {
    menu: 'FAQ',
    title: 'Preguntas frecuentes (FAQ)',
    metaTitle: 'Preguntas frecuentes (FAQ) – Calculadora de análisis numérico',
    metaDescription:
      'Respuestas sobre cómo escribir ecuaciones, raíces dobles, soluciones complejas, precisión de los resultados y diferencias entre los cuatro métodos.',
    all: 'Todo',
    categories: { input: 'Entrada', results: 'Soluciones y gráfica', methods: 'Métodos' },
    items: [
      {
        id: 'powers',
        category: 'input',
        question: '¿Cómo escribo potencias y fracciones?',
        answer: 'Escribe el exponente después de ^, como en x^4, o pulsa el botón x⁴. Escribe las fracciones como 1/2 y los decimales con punto, como 0.5.',
      },
      {
        id: 'degree',
        category: 'input',
        question: '¿Se pueden resolver ecuaciones de grado 5 o mayor?',
        answer: 'Solo se resuelven ecuaciones que, una vez simplificadas, son de grado 4 o menor. Incluye las de grado 1, 2 y 3.',
      },
      {
        id: 'complex',
        category: 'results',
        question: '¿Se pueden obtener soluciones complejas?',
        answer: 'Solo se muestran las soluciones reales. Si la gráfica no toca el eje x, la herramienta indica que no hay solución real.',
      },
      {
        id: 'double-root',
        category: 'results',
        question: '¿Qué es una raíz doble?',
        answer: 'Es la misma solución repetida dos veces. Por ejemplo, en (x − 1)² = 0, x = 1 es una raíz doble: la gráfica toca el eje x en ese punto y vuelve atrás.',
      },
      {
        id: 'accuracy',
        category: 'results',
        question: '¿Los resultados son exactos?',
        answer: 'Son aproximaciones numéricas con seis decimales. Por ejemplo, √2 aparece como 1.414214.',
      },
      {
        id: 'which-method',
        category: 'methods',
        question: '¿Qué método debo elegir?',
        answer: 'La lista de soluciones reales es siempre la misma. El método solo cambia los pasos de cálculo que se muestran. Newton-Raphson y la secante suelen acercarse en pocos pasos, mientras que la bisección y la falsa posición van estrechando un intervalo que contiene la solución. La tabla comparativa muestra los pasos de los cuatro.',
      },
      {
        id: 'no-convergence',
        category: 'methods',
        question: '¿Por qué dice que no convergió?',
        answer: 'Newton-Raphson falla cuando la tangente queda horizontal, y la secante cuando lo hace la recta que pasa por sus dos puntos. Los valores también pueden saltar de un lado a otro sin parar. Prueba un valor inicial más cercano a una solución. Si la ecuación no tiene solución real, ningún valor inicial converge.',
      },
      {
        id: 'start-value',
        category: 'methods',
        question: '¿Cómo cambio el valor inicial?',
        answer: 'Con Newton-Raphson y la secante, haz clic en la gráfica o escribe un número en el campo del valor inicial. La secante tiene dos valores iniciales. Con la bisección y la falsa posición, escribe los dos extremos del intervalo, a y b.',
      },
    ],
  },
}
