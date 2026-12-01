function category(idCategorie, nomCategorie, children = []) {
  return {
    idCategorie,
    nomCategorie,
    inverseCatIdCategorieNavigation: children.map(child => ({ ...child, catIdCategorie: idCategorie })),
  }
}

const bikeCategories = [
  category(10, 'VTT', [category(11, 'Trail')]),
  category(20, 'Route', [category(21, 'Endurance')]),
  category(30, 'VTT électrique', [category(31, 'Trail électrique')]),
]
const accessoryCategories = [category(40, 'Accessoires', [category(41, 'Équipement')])]

function bike(reference, idModele, nomModele, prix, idCategorie, typeVelo, nomCouleur, hexaCouleur, poids) {
  return {
    reference, idModele, prix, poids,
    nomArticle: nomModele,
    idCouleurNavigation: { nomCouleur, hexaCouleur },
    idModeleNavigation: {
      idModele, idCategorie, nomModele, typeVelo, materiauCadre: 'Aluminium',
      idDescriptionNavigation: { texteDescription: 'Modèle fictif du catalogue de démonstration.' },
    },
  }
}

const bikes = [
  bike('000102', 101, 'Trail 29', 1099, 11, 'musculaire', 'Gris', '#64748b', 14.2),
  bike('001122', 102, 'Trail 27', 899, 11, 'musculaire', 'Bleu', '#2563eb', 13.8),
  bike('019283', 103, 'Route Endurance', 1599, 21, 'musculaire', 'Noir', '#171717', 9.4),
  bike('030405', 104, 'Trail électrique', 2999, 31, 'electrique', 'Vert', '#15803d', 23.5),
  bike('060708', 105, 'Trail électrique Plus', 3599, 31, 'electrique', 'Gris', '#64748b', 24.1),
]

const accessories = [
  { reference: '11947', nomArticle: 'Équipement de sortie', prix: 39, idCategorie: 41 },
  { reference: '14695', nomArticle: 'Accessoire de randonnée', prix: 59, idCategorie: 41 },
]
const articles = [...bikes, ...accessories]

export function getDemoCatalogData(path) {
  const [resource, action, id] = path.split('/')
  const article = articles.find(item => item.reference === id)

  if (resource === 'CategorieVelo' || resource === 'CategorieAccessoire') {
    const categories = resource === 'CategorieVelo' ? bikeCategories : accessoryCategories
    if (action === 'GetSubCategories') {
      return categories.find(item => item.idCategorie === Number(id))?.inverseCatIdCategorieNavigation ?? []
    }
    return categories
  }

  switch (resource + '/' + action) {
    case 'VarianteVelo/GetVariantes': return bikes
    case 'Accessoire/GetAccessoires': return accessories
    case 'Articles/GetArticles': return articles
    case 'VarianteVelo/GetFullDetails':
    case 'Accessoire/GetDetails': return article
    case 'Articles/GetStock': return { articleInventaires: [] }
    case 'Articles/GetSimilar': return (article?.idModele ? bikes : accessories).filter(item => item !== article)
    case 'ACaracteristique/GetByArticle': return []
    case 'Accessoire/GetCompatibleWith': return accessories
    case 'Accessoire/GetByCategory': return accessories.filter(item => item.idCategorie === Number(id))
    case 'Modele/GetByCategory':
      return bikes.map(item => item.idModeleNavigation).filter(item => item.idCategorie === Number(id))
    case 'Modele/GetDetails':
      return { varianteVelos: bikes.filter(item => item.idModele === Number(id)) }
    default: return undefined
  }
}
