import type { Article } from './index'

export const pt: Article = {
  breadcrumb: 'Você está aqui',
  home: {
    metaTitle: 'Calculadora de análise numérica – equações com gráfico',
    metaDescription:
      'Ferramenta gratuita de análise numérica: todas as soluções reais de uma equação de grau 4 ou menor no gráfico, com Newton-Raphson, secante, bisseção e falsa posição.',
    usage: {
      title: 'Como digitar uma equação',
      paragraphs: ['Digite a equação como você a escreveria à mão. O gráfico e as soluções mudam enquanto você digita, sem botão de calcular.'],
      list: [
        'Escreva potências como x^4. Decimais com ponto e frações como 1/2 também funcionam.',
        'Expressões entre parênteses, como (x − 1)²(x + 2) = 0, são expandidas automaticamente.',
        'Pode haver termos nos dois lados, como em x³ = 2x + 1. Sem o sinal de igual, considera-se = 0.',
      ],
    },
  },
  methods: {
    menu: 'Métodos',
    title: 'Como as equações são resolvidas',
    metaTitle: 'Análise numérica – Newton, secante, bisseção e falsa posição',
    metaDescription:
      'Como a análise numérica encontra todas as soluções reais de uma equação: princípio, fórmula e limites de Newton-Raphson, secante, bisseção e falsa posição.',
    intro: {
      title: 'O que é análise numérica?',
      paragraphs: [
        'A análise numérica estuda métodos que chegam a uma aproximação suficientemente boa repetindo cálculos, em vez de transformar uma fórmula para obter a resposta exata. Ela é usada para resolver equações e também para calcular integrais e equações diferenciais.',
        'Por exemplo, √2, solução de x² = 2, não pode ser escrita por completo em decimais. Mas, partindo de 1, quatro etapas do método de Newton-Raphson dão um valor correto até a sétima casa decimal. Esta ferramenta resolve as equações da mesma forma.',
      ],
    },
    sections: [
      {
        title: 'Como todas as soluções reais são encontradas',
        paragraphs: [
          'As soluções reais de uma equação são as coordenadas x dos pontos em que o gráfico de f(x) encontra o eixo x. A ferramenta procura primeiro onde a derivada f′(x) é zero, ou seja, todos os lugares em que o gráfico pode mudar de direção.',
          'Entre dois desses pontos vizinhos, o gráfico só sobe ou só desce. Por isso, cada intervalo contém no máximo uma solução, e verificar todos eles encontra todas as soluções reais, seja qual for o valor inicial.',
        ],
      },
      {
        title: 'O método de Newton-Raphson',
        paragraphs: [
          'Traça-se a tangente ao gráfico no ponto atual e usa-se como próximo valor o ponto em que ela corta o eixo x. Repete-se até que o valor quase não mude.',
          'Perto de uma solução simples, a convergência é muito rápida. Se a tangente for quase horizontal, o valor pode ir para muito longe e, dependendo do valor inicial, chegar a outra solução ou a nenhuma. Na calculadora, clique no gráfico para mudar o valor inicial e ver a diferença.',
        ],
        formula: 'newton',
      },
      {
        title: 'O método da secante',
        paragraphs: [
          'Traça-se uma reta por dois pontos do gráfico e usa-se como próximo valor o ponto em que ela corta o eixo x. Repete-se com os dois pontos mais recentes.',
          'Ele troca a tangente de Newton-Raphson por uma reta que passa por dois pontos, então não precisa de derivada. Em geral, leva algumas etapas a mais que Newton-Raphson e menos que a bisseção, mas não mantém a solução dentro de um intervalo e, por isso, pode não convergir dependendo dos valores iniciais.',
        ],
        formula: 'secant',
      },
      {
        title: 'O método da bisseção',
        paragraphs: [
          'Parte-se de um intervalo em que f(a) e f(b) têm sinais opostos e divide-se esse intervalo ao meio repetidamente. Verifica-se o sinal no ponto médio e mantém-se a metade que contém a solução.',
          'É mais lento que Newton-Raphson, mas, em uma função contínua com sinais opostos nas extremidades, sempre se aproxima de uma solução. Não pode ser usado quando o gráfico toca o eixo x sem cruzá-lo.',
        ],
        formula: 'bisection',
      },
      {
        title: 'O método da falsa posição',
        paragraphs: [
          'Como a bisseção, parte de um intervalo em que f(a) e f(b) têm sinais opostos. Em vez do ponto médio, divide o intervalo onde a reta que liga as duas extremidades corta o eixo x e mantém a parte que contém a solução.',
          'A solução fica sempre dentro do intervalo, e o método costuma ser mais rápido que a bisseção. Mas, se o gráfico for muito curvo para um lado, uma extremidade pode quase não se mover e o método fica mais lento que a bisseção.',
        ],
        formula: 'falsePosition',
      },
    ],
  },
  faq: {
    menu: 'FAQ',
    title: 'Perguntas frequentes (FAQ)',
    metaTitle: 'Perguntas frequentes (FAQ) – Calculadora de análise numérica',
    metaDescription:
      'Respostas sobre como digitar equações, raízes duplas, soluções complexas, precisão dos resultados e diferenças entre os quatro métodos.',
    all: 'Tudo',
    categories: { input: 'Entrada', results: 'Soluções e gráfico', methods: 'Métodos' },
    items: [
      {
        id: 'powers',
        category: 'input',
        question: 'Como digito potências e frações?',
        answer: 'Digite o expoente depois de ^, como em x^4, ou pressione o botão x⁴. Escreva frações como 1/2 e decimais com ponto, como 0.5.',
      },
      {
        id: 'degree',
        category: 'input',
        question: 'É possível resolver equações de grau 5 ou maior?',
        answer: 'Só é possível resolver equações que, depois de simplificadas, tenham grau 4 ou menor. Isso inclui as de grau 1, 2 e 3.',
      },
      {
        id: 'complex',
        category: 'results',
        question: 'É possível obter soluções complexas?',
        answer: 'Apenas as soluções reais são mostradas. Se o gráfico não encontra o eixo x, a ferramenta informa que não há solução real.',
      },
      {
        id: 'double-root',
        category: 'results',
        question: 'O que é uma raiz dupla?',
        answer: 'É a mesma solução repetida duas vezes. Por exemplo, em (x − 1)² = 0, x = 1 é uma raiz dupla: o gráfico toca o eixo x nesse ponto e volta.',
      },
      {
        id: 'accuracy',
        category: 'results',
        question: 'Os resultados são exatos?',
        answer: 'São aproximações numéricas com seis casas decimais. Por exemplo, √2 aparece como 1.414214.',
      },
      {
        id: 'which-method',
        category: 'methods',
        question: 'Qual método devo escolher?',
        answer: 'A lista de soluções reais é sempre a mesma. O método só muda as etapas de cálculo mostradas. Newton-Raphson e a secante costumam se aproximar em poucas etapas, enquanto a bisseção e a falsa posição estreitam um intervalo que contém a solução. A tabela comparativa mostra as etapas dos quatro.',
      },
      {
        id: 'no-convergence',
        category: 'methods',
        question: 'Por que aparece que não convergiu?',
        answer: 'Newton-Raphson falha quando a tangente fica horizontal, e a secante quando isso acontece com a reta que passa por seus dois pontos. Os valores também podem ficar indo e voltando. Tente um valor inicial mais próximo de uma solução. Se a equação não tem solução real, nenhum valor inicial converge.',
      },
      {
        id: 'start-value',
        category: 'methods',
        question: 'Como mudo o valor inicial?',
        answer: 'Com Newton-Raphson e a secante, clique no gráfico ou digite um número no campo do valor inicial. A secante tem dois valores iniciais. Com a bisseção e a falsa posição, digite as duas extremidades do intervalo, a e b.',
      },
    ],
  },
}
