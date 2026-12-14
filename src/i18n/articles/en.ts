import type { Article } from './index'

export const en: Article = {
  breadcrumb: 'You are here',
  home: {
    metaTitle: 'Numerical Analysis Calculator – Solve Equations on a Graph',
    metaDescription:
      'Enter an equation up to degree 4 to find every real solution on a graph. Free numerical analysis tool comparing Newton–Raphson, secant, bisection and false position.',
    usage: {
      title: 'How to enter an equation',
      paragraphs: ['Type the equation the way you would write it. The graph and solutions update as you type, so there is no calculate button.'],
      list: [
        'Write powers as x^4. Decimals and fractions such as 1/2 also work.',
        'Expressions in parentheses, such as (x − 1)²(x + 2) = 0, are expanded for you.',
        'Both sides of the equation can contain terms, as in x³ = 2x + 1. Without an equals sign, = 0 is assumed.',
      ],
    },
  },
  methods: {
    menu: 'Methods',
    title: 'How equations are solved',
    metaTitle: 'Numerical Analysis: Newton, Secant, Bisection and False Position',
    metaDescription:
      'How numerical analysis finds every real solution of an equation, with clear explanations of the Newton–Raphson, secant, bisection and false position methods.',
    intro: {
      title: 'What is numerical analysis?',
      paragraphs: [
        'Numerical analysis is the study of methods that reach a close enough approximation by repeating calculations, instead of rearranging a formula to get an exact answer. It is used to solve equations, and also to compute integrals and differential equations.',
        'For example, √2, a solution of x² = 2, cannot be written out in full as a decimal. Starting from 1, four steps of the Newton–Raphson method give a value that is correct to seven decimal places. This solver works in the same way.',
      ],
    },
    sections: [
      {
        title: 'How every real solution is found',
        paragraphs: [
          'The real solutions of an equation are the x-coordinates where the graph of f(x) meets the x-axis. The solver first finds where the derivative f′(x) is zero, which gives every place where the graph can change direction.',
          'Between two neighbouring points of this kind, the graph only rises or only falls. Each interval therefore holds at most one solution, and checking them all finds every real solution, whatever the starting value.',
        ],
      },
      {
        title: 'The Newton–Raphson method',
        paragraphs: [
          'Draw the tangent to the graph at the current point and take the place where it crosses the x-axis as the next value. Repeat until the value barely changes.',
          'Near a solution that is not repeated, it converges very quickly. If the tangent is almost horizontal it can jump far away, and depending on the starting value it may reach a different solution or none at all. In the numerical analysis calculator, click the graph to change the starting value and see the difference.',
        ],
        formula: 'newton',
      },
      {
        title: 'The secant method',
        paragraphs: [
          'Draw a straight line through two points on the graph and take the place where it crosses the x-axis as the next value. Repeat with the two most recent points.',
          'It replaces the tangent of Newton–Raphson with a line through two points, so no derivative is needed. It usually takes a few more steps than Newton–Raphson and fewer than bisection, but it does not keep the solution inside an interval, so some starting values may not converge.',
        ],
        formula: 'secant',
      },
      {
        title: 'The bisection method',
        paragraphs: [
          'Start with an interval where f(a) and f(b) have opposite signs, then keep halving it. Check the sign at the midpoint and keep the half that contains the solution.',
          'It is slower than Newton–Raphson, but for a continuous function with opposite signs at the ends it always closes in on a solution. It cannot be used where the graph only touches the x-axis without crossing it.',
        ],
        formula: 'bisection',
      },
      {
        title: 'The false position method',
        paragraphs: [
          'Like bisection, it starts with an interval where f(a) and f(b) have opposite signs. Instead of the midpoint, it splits the interval where the straight line between the two end points crosses the x-axis, and keeps the part that contains the solution.',
          'The solution always stays inside the interval, and it is often faster than bisection. If the graph curves strongly to one side, however, one end may barely move and it can become slower than bisection.',
        ],
        formula: 'falsePosition',
      },
    ],
  },
  faq: {
    menu: 'FAQ',
    title: 'Frequently asked questions (FAQ)',
    metaTitle: 'FAQ – Numerical Analysis Calculator',
    metaDescription:
      'Answers about entering equations, double roots and complex solutions, the accuracy of results, and how the four methods differ.',
    all: 'All',
    categories: { input: 'Input', results: 'Solutions and graph', methods: 'Methods' },
    items: [
      {
        id: 'powers',
        category: 'input',
        question: 'How do I enter powers and fractions?',
        answer: 'Type the exponent after ^, as in x^4, or press the x⁴ button. Write fractions as 1/2 and decimals with a period, as in 0.5.',
      },
      {
        id: 'degree',
        category: 'input',
        question: 'Can it solve equations of degree 5 or higher?',
        answer: 'Only equations that simplify to degree 4 or lower can be solved. That includes linear, quadratic and cubic equations.',
      },
      {
        id: 'complex',
        category: 'results',
        question: 'Can it find complex solutions?',
        answer: 'It shows real solutions only. If the graph never meets the x-axis, it tells you that there is no real solution.',
      },
      {
        id: 'double-root',
        category: 'results',
        question: 'What is a double root?',
        answer: 'It is the same solution occurring twice. In (x − 1)² = 0, for example, x = 1 is a double root, and the graph touches the x-axis there and turns back.',
      },
      {
        id: 'accuracy',
        category: 'results',
        question: 'Are the results exact?',
        answer: 'They are numerical approximations shown to six decimal places. For example, √2 appears as 1.414214.',
      },
      {
        id: 'which-method',
        category: 'methods',
        question: 'Which method should I choose?',
        answer: 'The list of real solutions is the same whichever you choose. The method only affects the calculation steps shown. Newton–Raphson and secant usually close in within a few steps, while bisection and false position keep narrowing an interval that contains the solution. The comparison table shows the step counts of all four.',
      },
      {
        id: 'no-convergence',
        category: 'methods',
        question: 'Why does it say the method did not converge?',
        answer: 'Newton–Raphson fails when its tangent becomes horizontal, and the secant method fails when the line through its two points does. Both can also keep jumping back and forth. Try a starting value closer to a solution. If the equation has no real solution, no starting value will converge.',
      },
      {
        id: 'start-value',
        category: 'methods',
        question: 'How do I change the starting value?',
        answer: 'With Newton–Raphson and secant, click the graph or type a number in the starting value box. The secant method has two starting values. With bisection and false position, enter the two ends of the interval, a and b.',
      },
    ],
  },
}
