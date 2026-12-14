import type { Article } from './index'

export const fr: Article = {
  breadcrumb: 'Vous êtes ici',
  home: {
    metaTitle: 'Calculateur d’analyse numérique – équations et graphique',
    metaDescription:
      'Outil gratuit d’analyse numérique : toutes les solutions réelles d’une équation de degré 4 ou moins sur un graphique, avec Newton-Raphson, sécante, dichotomie et fausse position.',
    usage: {
      title: 'Comment saisir une équation',
      paragraphs: ['Saisissez l’équation comme vous l’écririez à la main. Le graphique et les solutions changent pendant la saisie, sans bouton de calcul.'],
      list: [
        'Écrivez les puissances sous la forme x^4. Les nombres décimaux avec un point et les fractions comme 1/2 sont acceptés.',
        'Les expressions entre parenthèses, comme (x − 1)²(x + 2) = 0, sont développées automatiquement.',
        'Les deux membres peuvent contenir des termes, comme dans x³ = 2x + 1. Sans signe égal, = 0 est sous-entendu.',
      ],
    },
  },
  methods: {
    menu: 'Méthodes',
    title: 'Comment les équations sont résolues',
    metaTitle: 'Analyse numérique – Newton, sécante, dichotomie, fausse position',
    metaDescription:
      'Comment l’analyse numérique trouve toutes les solutions réelles d’une équation : principe, formule et limites de Newton-Raphson, de la sécante, de la dichotomie et de la fausse position.',
    intro: {
      title: 'Qu’est-ce que l’analyse numérique ?',
      paragraphs: [
        'L’analyse numérique étudie les méthodes qui donnent une valeur approchée assez précise en répétant des calculs, au lieu de transformer une formule pour obtenir la réponse exacte. Elle sert à résoudre des équations, mais aussi à calculer des intégrales et des équations différentielles.',
        'Par exemple, √2, solution de x² = 2, ne peut pas s’écrire entièrement en décimales. En partant de 1, quatre étapes de la méthode de Newton-Raphson donnent pourtant une valeur exacte à sept décimales. Cet outil résout les équations de la même façon.',
      ],
    },
    sections: [
      {
        title: 'Comment toutes les solutions réelles sont trouvées',
        paragraphs: [
          'Les solutions réelles d’une équation sont les abscisses des points où le graphique de f(x) rencontre l’axe des x. L’outil cherche d’abord où la dérivée f′(x) s’annule, ce qui donne tous les endroits où le graphique peut changer de sens.',
          'Entre deux points voisins de ce type, le graphique ne fait que monter ou que descendre. Chaque intervalle contient donc au plus une solution, et leur examen complet donne toutes les solutions réelles, quelle que soit la valeur initiale.',
        ],
      },
      {
        title: 'La méthode de Newton-Raphson',
        paragraphs: [
          'On trace la tangente au graphique au point actuel, puis on prend comme valeur suivante le point où elle coupe l’axe des x. On recommence jusqu’à ce que la valeur ne change presque plus.',
          'Près d’une solution simple, la convergence est très rapide. Si la tangente est presque horizontale, la valeur peut partir très loin ; selon la valeur initiale, on peut atteindre une autre solution ou n’en atteindre aucune. Dans le calculateur, cliquez sur le graphique pour changer la valeur initiale et voir la différence.',
        ],
        formula: 'newton',
      },
      {
        title: 'La méthode de la sécante',
        paragraphs: [
          'On trace une droite passant par deux points du graphique et on prend comme valeur suivante le point où elle coupe l’axe des x. On recommence avec les deux points les plus récents.',
          'Elle remplace la tangente de Newton-Raphson par une droite passant par deux points : aucune dérivée n’est nécessaire. Elle demande en général un peu plus d’étapes que Newton-Raphson et moins que la dichotomie, mais elle n’enferme pas la solution dans un intervalle et peut donc ne pas converger selon les valeurs initiales.',
        ],
        formula: 'secant',
      },
      {
        title: 'La méthode de dichotomie',
        paragraphs: [
          'On part d’un intervalle où f(a) et f(b) sont de signes contraires, puis on le divise sans cesse en deux. On vérifie le signe au milieu et on garde la moitié qui contient la solution.',
          'Elle est plus lente que Newton-Raphson, mais pour une fonction continue de signes contraires aux extrémités, elle s’approche toujours d’une solution. Elle ne convient pas lorsque le graphique touche l’axe des x sans le traverser.',
        ],
        formula: 'bisection',
      },
      {
        title: 'La méthode de la fausse position',
        paragraphs: [
          'Comme la dichotomie, elle part d’un intervalle où f(a) et f(b) sont de signes contraires. Au lieu du milieu, elle coupe l’intervalle là où la droite reliant les deux extrémités rencontre l’axe des x, puis garde la partie qui contient la solution.',
          'La solution reste toujours dans l’intervalle et la méthode est souvent plus rapide que la dichotomie. Mais si le graphique est très courbé d’un côté, une extrémité peut presque ne pas bouger et la méthode devient alors plus lente que la dichotomie.',
        ],
        formula: 'falsePosition',
      },
    ],
  },
  faq: {
    menu: 'FAQ',
    title: 'Foire aux questions (FAQ)',
    metaTitle: 'FAQ – Calculateur d’analyse numérique',
    metaDescription:
      'Réponses sur la saisie des équations, les racines doubles, les solutions complexes, la précision des résultats et les différences entre les quatre méthodes.',
    all: 'Tout',
    categories: { input: 'Saisie', results: 'Solutions et graphique', methods: 'Méthodes' },
    items: [
      {
        id: 'powers',
        category: 'input',
        question: 'Comment saisir les puissances et les fractions ?',
        answer: 'Écrivez l’exposant après ^, comme dans x^4, ou appuyez sur le bouton x⁴. Écrivez les fractions sous la forme 1/2 et les décimaux avec un point, comme 0.5.',
      },
      {
        id: 'degree',
        category: 'input',
        question: 'Peut-on résoudre des équations de degré 5 ou plus ?',
        answer: 'Seules les équations de degré 4 ou moins après simplification sont acceptées, y compris celles de degré 1, 2 et 3.',
      },
      {
        id: 'complex',
        category: 'results',
        question: 'Peut-on obtenir les solutions complexes ?',
        answer: 'Seules les solutions réelles sont affichées. Si le graphique ne rencontre pas l’axe des x, l’outil indique qu’il n’y a aucune solution réelle.',
      },
      {
        id: 'double-root',
        category: 'results',
        question: 'Qu’est-ce qu’une racine double ?',
        answer: 'C’est une même solution qui apparaît deux fois. Par exemple, dans (x − 1)² = 0, x = 1 est une racine double : le graphique y touche l’axe des x puis repart.',
      },
      {
        id: 'accuracy',
        category: 'results',
        question: 'Les résultats sont-ils exacts ?',
        answer: 'Ce sont des approximations numériques affichées avec six décimales. Par exemple, √2 s’affiche 1.414214.',
      },
      {
        id: 'which-method',
        category: 'methods',
        question: 'Quelle méthode choisir ?',
        answer: 'La liste des solutions réelles est toujours la même. La méthode ne change que les étapes de calcul affichées. Newton-Raphson et la sécante s’approchent en général en peu d’étapes, tandis que la dichotomie et la fausse position resserrent un intervalle contenant la solution. Le tableau comparatif montre le nombre d’étapes des quatre méthodes.',
      },
      {
        id: 'no-convergence',
        category: 'methods',
        question: 'Pourquoi le calcul ne converge-t-il pas ?',
        answer: 'Newton-Raphson échoue lorsque la tangente devient horizontale, et la sécante lorsque la droite passant par ses deux points le devient. Les valeurs peuvent aussi osciller sans fin. Essayez une valeur initiale plus proche d’une solution. Si l’équation n’a aucune solution réelle, aucune valeur initiale ne convient.',
      },
      {
        id: 'start-value',
        category: 'methods',
        question: 'Comment changer la valeur initiale ?',
        answer: 'Avec Newton-Raphson et la sécante, cliquez sur le graphique ou saisissez un nombre dans le champ de valeur initiale. La sécante a deux valeurs initiales. Avec la dichotomie et la fausse position, saisissez les deux bornes de l’intervalle, a et b.',
      },
    ],
  },
}
