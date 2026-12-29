<template>
  <div>
    <p v-if="bandeau" class="bg-accent-500 px-4 py-2 text-center text-sm font-semibold">{{ bandeau }}</p>

    <!-- Héro : recherche par nom ou référence -->
    <section class="qt-hero text-white">
      <div class="mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-20 lg:px-8">
        <p class="qt-condensed text-base font-bold uppercase tracking-[0.18em] text-[color:var(--qt-yellow)]">
          Outillage &amp; quincaillerie
        </p>
        <h1 class="mt-3 max-w-3xl text-5xl uppercase leading-[0.95] sm:text-7xl">L'outillage qui tient le chantier</h1>
        <p class="mt-5 max-w-xl text-base text-[#c6c8cc] sm:text-lg">
          Outils à main, électroportatif, visserie et protection. Cherchez par nom ou par référence, commandez en ligne.
        </p>

        <form class="mt-8 flex max-w-2xl gap-2 rounded-[4px] bg-white p-2" role="search" @submit.prevent="rechercher">
          <label for="qt-recherche" class="sr-only">Produit ou référence recherché</label>
          <input
            id="qt-recherche"
            v-model="recherche"
            type="search"
            placeholder="Perceuse, clé à molette, référence…"
            class="min-w-0 flex-1 bg-transparent px-3 text-base text-[#16181b]"
          />
          <button type="submit" class="btn btn-primary px-6 py-3">Chercher</button>
        </form>
      </div>
    </section>
    <div class="qt-stripe" aria-hidden="true"></div>

    <!-- Rayons : les catégories de la boutique, sinon les grands univers du métier -->
    <section class="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <h2 class="text-3xl uppercase sm:text-4xl">Nos rayons</h2>
      <ul class="mt-6 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        <li v-for="rayon in rayons" :key="rayon.cle">
          <router-link :to="rayon.lien" class="qt-rayon flex h-full flex-col justify-between gap-6 p-4 sm:p-5">
            <component :is="rayon.icone" class="h-8 w-8" aria-hidden="true" />
            <span>
              <span class="qt-condensed block text-xl font-bold uppercase leading-tight">{{ rayon.nom }}</span>
              <span v-if="rayon.detail" class="mt-1 block text-sm text-neutral-700">{{ rayon.detail }}</span>
            </span>
          </router-link>
        </li>
      </ul>
    </section>

    <!-- Catalogue -->
    <section class="border-t border-divider bg-neutral-100 py-12">
      <div class="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div class="mb-8 flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 class="text-3xl uppercase sm:text-4xl">Derniers arrivages</h2>
            <p v-if="total" class="mt-1 text-neutral-700">{{ total }} références au catalogue</p>
          </div>
          <router-link to="/shop" class="btn btn-secondary px-4 py-2">Tout le catalogue</router-link>
        </div>

        <ProductGridSkeleton v-if="chargement" />
        <p v-else-if="erreur" class="text-neutral-700">Le catalogue ne répond pas pour le moment. Rechargez la page.</p>
        <div v-else-if="!produits.length" class="rounded-[4px] border-2 border-dashed border-divider bg-bg px-6 py-10 text-center">
          <p class="qt-condensed text-2xl font-bold uppercase">Le catalogue arrive</p>
          <p class="mx-auto mt-2 max-w-md text-neutral-700">
            Les produits ne sont pas encore en ligne. Envoyez-nous votre besoin par la commande rapide.
          </p>
          <router-link to="/commande-rapide" class="btn btn-primary mt-5 px-5 py-3">Commande rapide</router-link>
        </div>
        <div v-else class="grid grid-cols-2 gap-3 sm:gap-6 md:grid-cols-3 lg:grid-cols-4">
          <ProductCard v-for="p in produits" :key="p.id" :product="p" />
        </div>
      </div>
    </section>

    <!-- Comment commander -->
    <section class="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <ol class="grid gap-6 sm:grid-cols-3">
        <li v-for="(etape, i) in etapes" :key="etape.titre" class="flex gap-4 border-t-4 border-[color:var(--qt-night)] pt-4">
          <span class="qt-condensed text-4xl font-bold leading-none text-accent-500">{{ i + 1 }}</span>
          <div>
            <h2 class="text-xl uppercase">{{ etape.titre }}</h2>
            <p class="text-sm text-neutral-700">{{ etape.texte }}</p>
          </div>
        </li>
      </ol>
    </section>

    <!-- Commande rapide -->
    <section class="bg-[color:var(--qt-yellow)] text-[color:var(--qt-night)]">
      <div class="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 py-9 sm:px-6 lg:px-8">
        <div>
          <h2 class="text-3xl uppercase">Une liste de chantier à commander ?</h2>
          <p class="mt-1">Passez par la commande rapide.</p>
        </div>
        <router-link to="/commande-rapide" class="btn bg-[color:var(--qt-night)] px-6 py-3 text-white">Commande rapide</router-link>
      </div>
    </section>
  </div>
</template>

<script setup>
import { computed, inject, ref } from 'vue'
import { useRouter } from 'vue-router'
import {
  BoltIcon,
  Cog6ToothIcon,
  ShieldCheckIcon,
  WrenchScrewdriverIcon,
} from '@heroicons/vue/24/outline'
import api from '@/api/axios'
import { useCategoryStore } from '@/stores/categoryStore'
import ProductCard from '@/components/product/ProductCard.vue'
import ProductGridSkeleton from '@/components/ui/ProductGridSkeleton.vue'

const router = useRouter()
const config = inject('shopConfig', {})
const categoryStore = useCategoryStore()

const bandeau = computed(() => {
  const e = config?.ecommerce
  return e && String(e.promo_banner_enabled) === 'true' ? e.promo_banner : ''
})

const UNIVERS = [
  { nom: 'Outils à main', icone: WrenchScrewdriverIcon },
  { nom: 'Électroportatif', icone: BoltIcon },
  { nom: 'Visserie & fixation', icone: Cog6ToothIcon },
  { nom: 'Protection & chantier', icone: ShieldCheckIcon },
]

const rayons = computed(() => {
  const categories = categoryStore.categories ?? []
  if (!categories.length) {
    return UNIVERS.map((u) => ({ cle: u.nom, nom: u.nom, icone: u.icone, lien: { name: 'shop', query: { search: u.nom } } }))
  }
  return categories.slice(0, 8).map((c, i) => ({
    cle: c.id,
    nom: c.name,
    detail: c.products_count ? `${c.products_count} produits` : '',
    icone: UNIVERS[i % UNIVERS.length].icone,
    lien: { name: 'shop', query: { category: c.id } },
  }))
})

const etapes = [
  { titre: 'Cherchez', texte: 'Par nom, rayon ou référence.' },
  { titre: 'Ajoutez au panier', texte: 'Le prix et la disponibilité sont affichés.' },
  { titre: 'Commandez', texte: 'En ligne ou par la commande rapide.' },
]

const recherche = ref('')
function rechercher() {
  const search = recherche.value.trim()
  router.push({ name: 'shop', query: search ? { search } : {} })
}

const produits = ref([])
const total = ref(0)
const chargement = ref(true)
const erreur = ref(false)

api.get('/products', { params: { per_page: 8 } })
  .then(({ data }) => {
    produits.value = Array.isArray(data) ? data : (data?.data ?? [])
    total.value = data?.total ?? 0
  })
  .catch(() => { erreur.value = true })
  .finally(() => { chargement.value = false })

categoryStore.fetchCategories()
</script>

<style scoped>
/* Fond « plan d'atelier » : quadrillage discret sur anthracite. */
.qt-hero {
  background-color: #16181b;
  background-image:
    linear-gradient(rgb(255 255 255 / 0.045) 1px, transparent 1px),
    linear-gradient(90deg, rgb(255 255 255 / 0.045) 1px, transparent 1px);
  background-size: 32px 32px;
}
.qt-rayon {
  border: 1px solid var(--color-divider);
  border-bottom: 4px solid var(--qt-night);
  border-radius: 4px;
  transition: background-color 0.15s ease, border-color 0.15s ease;
}
.qt-rayon:hover {
  background: var(--qt-yellow);
  border-color: var(--qt-yellow);
  border-bottom-color: var(--qt-night);
}
.qt-rayon:hover .text-neutral-700 { color: var(--qt-night); }
</style>
