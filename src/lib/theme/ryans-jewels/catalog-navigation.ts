import type { AdminMenuItem } from './admin-menu.js'

// shortcut: empty collections use existing family photos; replace when collection photos are available.
// Hierarchy supplied in ryan-jewellers-designs-2026-09-21.csv; links use verified store category slugs.
export const catalogNavigation =[
  {
    "name": "Bracelets",
    "href": "/products?categories=bracelets",
    "children": [
      {
        "name": "Bolo Bracelets",
        "href": "/products?categories=bolo-bracelets%2Cbracelets-bolo-bracelets",
        "image": "/ryans-jewels/home/essentials/bracelet-transparent-v1.webp"
      },
      {
        "name": "Fancy Bracelets",
        "href": "/products?categories=fancy-bracelets%2Cbracelets-fancy-bracelets",
        "image": "/ryans-jewels/home/essentials/bracelet-transparent-v1.webp"
      },
      {
        "name": "Gemstone Bracelets",
        "href": "/products?categories=gemstone-bracelets%2Cbracelets-gemstone-bracelets",
        "image": "/ryans-jewels/home/essentials/bracelet-transparent-v1.webp"
      },
      {
        "name": "Tennis Bracelets",
        "href": "/products?categories=tennis-bracelets%2Cbracelets-tennis-bracelets",
        "image": "/ryans-jewels/home/essentials/bracelet-transparent-v1.webp"
      }
    ]
  },
  {
    "name": "Earrings",
    "href": "/products?categories=women",
    "children": [
      {
        "name": "Cluster -Circle Earrings",
        "href": "/products?categories=cluster-circle-earrings%2Cwomen-cluster-circle-earrings",
        "image": "https://media.jewelwesell.com/ryan/v1/earrings/RJ-E-8176/RJ-E-8176-YG-main.webp"
      },
      {
        "name": "Color Stone Earrings",
        "href": "/products?categories=color-stone-earrings%2Cwomen-color-stone-earrings",
        "image": "https://media.jewelwesell.com/ryan/v1/earrings/RJ-E-8211/RJ-E-8211-RG-main.webp"
      },
      {
        "name": "Fancy Earrings",
        "href": "/products?categories=fancy-earrings%2Cwomen-fancy-earrings",
        "image": "https://media.jewelwesell.com/ryan/v1/earrings/RJ-E-15371/RJ-E-15371-RG-main.webp"
      },
      {
        "name": "Halo Earrings",
        "href": "/products?categories=halo-earrings%2Cwomen-halo-earrings",
        "image": "https://media.jewelwesell.com/ryan/v1/earrings/RJ-E-8081/RJ-E-8081-YG-main.webp"
      },
      {
        "name": "Hoops and Huggies Earrings",
        "href": "/products?categories=hoops-huggies-earrings%2Cwomen-hoops-and-huggies-earrings",
        "image": "https://media.jewelwesell.com/ryan/v1/earrings/RJ-E-15561/RJ-E-15561-YG-main.webp"
      },
      {
        "name": "Micropave Earrings",
        "href": "/products?categories=micropave-earrings%2Cwomen-micropave-earrings",
        "image": "https://media.jewelwesell.com/ryan/v1/earrings/RJ-E-3710/RJ-E-3710-RG-main.webp"
      },
      {
        "name": "shapes and Symbolic Earrings",
        "href": "/products?categories=shapes-symbolic-earrings%2Cwomen-shapes-and-symbolic-earrings",
        "image": "https://media.jewelwesell.com/ryan/v1/earrings/RJ-E-302190/RJ-E-302190-RG-main.webp"
      },
      {
        "name": "Studs",
        "href": "/products?categories=studs%2Cwomen-studs",
        "image": "https://media.jewelwesell.com/ryan/v1/earrings/RJ-E-8210/RJ-E-8210-YG-main.webp"
      }
    ]
  },
  {
    "name": "Necklaces",
    "href": "/products?search=Necklaces",
    "children": [
      {
        "name": "Fancy Necklaces",
        "href": "/products?search=Fancy+Necklaces",
        "image": "/ryans-jewels/home/essentials/necklace-transparent-v1.webp"
      },
      {
        "name": "Gemstone Necklaces",
        "href": "/products?search=Gemstone+Necklaces",
        "image": "/ryans-jewels/home/essentials/necklace-transparent-v1.webp"
      },
      {
        "name": "Graduate Necklaces",
        "href": "/products?search=Graduate+Necklaces",
        "image": "/ryans-jewels/home/essentials/necklace-transparent-v1.webp"
      },
      {
        "name": "Tennis Necklaces",
        "href": "/products?search=Tennis+Necklaces",
        "image": "/ryans-jewels/home/essentials/necklace-transparent-v1.webp"
      }
    ]
  },
  {
    "name": "Pendants",
    "href": "/products?categories=pendants",
    "children": [
      {
        "name": "Circle Pendants",
        "href": "/products?categories=circle-pendants%2Cpendants-circle-pendants",
        "image": "https://media.jewelwesell.com/ryan/v1/pendants/RJ-P-3242/RJ-P-3242-YG-main.webp"
      },
      {
        "name": "Fancy Pendants",
        "href": "/products?categories=fancy-pendants%2Cpendants-fancy-pendants",
        "image": "https://media.jewelwesell.com/ryan/v1/pendants/RJ-P-3216/RJ-P-3216-YG-main.webp"
      },
      {
        "name": "Journey Pendants",
        "href": "/products?categories=journey-pendants%2Cpendants-journey-pendants",
        "image": "https://media.jewelwesell.com/ryan/v1/pendants/RJ-P-9624/RJ-P-9624-RG-main.webp"
      },
      {
        "name": "Memory Pendants",
        "href": "/products?categories=memory-pendants%2Cpendants-memory-pendants",
        "image": "https://media.jewelwesell.com/ryan/v1/pendants/RJ-P-15440/RJ-P-15440-YG-main.webp"
      },
      {
        "name": "Religious Pendants",
        "href": "/products?categories=pendants-religious-pendants",
        "image": "https://media.jewelwesell.com/ryan/v1/pendants/RJ-P-3728/RJ-P-3728-YG-main.webp"
      },
      {
        "name": "Solitaire Pendants",
        "href": "/products?categories=pendants-everyday-pendants-solitaire-pendants%2Csolitaire-pendants%2Cpendants-solitaire-pendants",
        "image": "https://media.jewelwesell.com/ryan/v1/pendants/RJ-P-3853/RJ-P-3853-RG-main.webp"
      }
    ]
  },
  {
    "name": "Rings",
    "href": "/products?categories=engagement,mens-rings-679,fancy-rings,color-stone-rings,religious-rings,eternity-bands",
    "children": [
      {
        "name": "Color Stone Rings",
        "href": "/products?categories=color-stone-rings",
        "image": "https://media.jewelwesell.com/ryan/v1/rings/RJ-R-12693/RJ-R-12693-YG-main.webp"
      },
      {
        "name": "Engagement Rings",
        "href": "/products?categories=engagement",
        "image": "https://media.jewelwesell.com/ryan/v1/rings/RJ-R-3450/RJ-R-3450-YG-main.webp"
      },
      {
        "name": "Engagement Sets",
        "href": "/products?categories=engagement&search=Engagement+Sets",
        "image": "https://media.jewelwesell.com/ryan/v1/rings/RJ-R-5037/RJ-R-5037-YG-main.webp"
      },
      {
        "name": "Eternity Bands",
        "href": "/products?categories=eternity-bands",
        "image": "https://media.jewelwesell.com/ryan/v1/rings/RJ-R-3214/RJ-R-3214-YG-main.webp"
      },
      {
        "name": "Fancy Rings",
        "href": "/products?categories=fancy-rings",
        "image": "https://media.jewelwesell.com/ryan/v1/rings/RJ-R-3521/RJ-R-3521-YG-main.webp"
      },
      {
        "name": "Initial Rings",
        "href": "/products?categories=engagement&search=Initial+Rings",
        "image": "https://media.jewelwesell.com/ryan/v1/rings/RJ-R-7860/RJ-R-7860-YG-main.webp"
      },
      {
        "name": "Mens Rings",
        "href": "/products?categories=mens-rings-679",
        "image": "https://media.jewelwesell.com/ryan/v1/rings/RJ-R-102088/RJ-R-102088-YG-main.webp"
      },
      {
        "name": "Religious Rings",
        "href": "/products?categories=religious-rings",
        "image": "https://media.jewelwesell.com/ryan/v1/rings/RJ-R-102404/RJ-R-102404-YG-main.webp"
      },
      {
        "name": "Solitaire Rings",
        "href": "/products?categories=engagement-shop-by-style-solitaire-rings",
        "image": "https://media.jewelwesell.com/ryan/v1/rings/RJ-R-103395/RJ-R-103395-YG-main.webp"
      },
      {
        "name": "Three Stone Rings",
        "href": "/products?categories=engagement-shop-by-style-three-stone",
        "image": "https://media.jewelwesell.com/ryan/v1/rings/RJ-R-16613/RJ-R-16613-YG-main.webp"
      },
      {
        "name": "Wedding Bands",
        "href": "/products?categories=engagement&search=Wedding+Bands",
        "image": "https://media.jewelwesell.com/ryan/v1/rings/RJ-R-3199/RJ-R-3199-YG-main.webp"
      }
    ]
  }
]

const categoryOrder = ['Rings', 'Earrings', 'Pendants', 'Bracelets', 'Necklaces']
catalogNavigation.sort((a, b) => categoryOrder.indexOf(a.name) - categoryOrder.indexOf(b.name))

export const catalogMegaMenu: AdminMenuItem[] = catalogNavigation.map((category) => ({
 name: category.name, href: category.href,
 children: [
  { name: 'Shop by style', href: category.href, children: category.children.slice(0, 6) },
  ...(category.children.length > 6 ? [{ name: 'More styles', href: category.href, children: category.children.slice(6) }] : [])
 ]
}))
