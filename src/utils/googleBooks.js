const API_KEY = 'AIzaSyD-9tSrke72PouQMnMX-a7eZSW0jkFMBWY' // public demo key
const BASE = 'https://www.googleapis.com/books/v1/volumes'

export const formatBook = (item) => {
  const info = item.volumeInfo || {}
  const sale = item.saleInfo || {}
  const img = info.imageLinks
  return {
    id: item.id,
    title: info.title || 'Unknown Title',
    authors: info.authors || ['Unknown Author'],
    description: info.description || 'No description available.',
    thumbnail: img?.thumbnail?.replace('http:', 'https:') || img?.smallThumbnail?.replace('http:', 'https:') || null,
    categories: info.categories || [],
    publishedDate: info.publishedDate || '',
    pageCount: info.pageCount || null,
    averageRating: info.averageRating || null,
    ratingsCount: info.ratingsCount || 0,
    language: info.language || 'en',
    price: sale.listPrice?.amount || sale.retailPrice?.amount || (9.99 + Math.floor(Math.random() * 20)),
    currency: sale.listPrice?.currencyCode || 'USD',
    previewLink: info.previewLink || null,
    infoLink: info.infoLink || null,
  }
}

export const searchBooks = async (query, maxResults = 12, startIndex = 0) => {
  const url = `${BASE}?q=${encodeURIComponent(query)}&maxResults=${maxResults}&startIndex=${startIndex}&langRestrict=en&printType=books`
  const res = await fetch(url)
  if (!res.ok) throw new Error('Failed to fetch books')
  const data = await res.json()
  return {
    items: (data.items || []).map(formatBook),
    totalItems: data.totalItems || 0,
  }
}

export const getBookById = async (id) => {
  const res = await fetch(`${BASE}/${id}`)
  if (!res.ok) throw new Error('Book not found')
  return formatBook(await res.json())
}

export const getFeaturedBooks = async () => {
  const queries = ['bestseller fiction 2024', 'award winning novel', 'popular non-fiction 2024']
  const q = queries[Math.floor(Math.random() * queries.length)]
  const { items } = await searchBooks(q, 8)
  return items
}

export const getBooksByCategory = async (category) => {
  const { items } = await searchBooks(`subject:${category}`, 12)
  return items
}
