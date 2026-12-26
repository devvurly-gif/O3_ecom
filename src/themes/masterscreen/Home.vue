<template>
  <div>
    <p v-if="bandeau" class="bg-accent-500 px-4 py-2 text-center text-sm font-medium text-white">{{ bandeau }}</p>

    <!-- Héro : recherche par modèle -->
    <section class="ms-hero text-white">
      <div class="mx-auto grid max-w-7xl items-center gap-12 px-4 py-14 sm:px-6 sm:py-20 lg:grid-cols-[1.25fr_1fr] lg:px-8">
        <div>
          <p class="text-sm font-bold uppercase tracking-[0.2em] text-[color:var(--ms-glow)]">Écrans LCD de remplacement</p>
          <h1 class="mt-4 text-4xl leading-[1.05] sm:text-6xl">Trouvez l'écran de votre modèle</h1>
          <p class="mt-5 max-w-md text-base text-[#b9c0d6] sm:text-lg">
            Cherchez par marque ou par modèle, ajoutez au panier et commandez en ligne.
          </p>

          <form class="mt-8 flex max-w-xl gap-2 rounded-2xl bg-white p-2" role="search" @submit.prevent="rechercher">
            <label for="ms-recherche" class="sr-only">Modèle recherché</label>
            <input
              id="ms-recherche"
              v-model="recherche"
              type="search"
              placeholder="Modèle ou référence"
              class="min-w-0 flex-1 bg-transparent px-3 text-base text-[#10162b]"
            />
            <button type="submit" class="btn btn-primary px-5 py-3">Chercher</button>
          </form>

          <ul v-if="marques.length" class="mt-5 flex flex-wrap gap-2" aria-label="Marques">
            <li v-for="m in marques" :key="m.id">
              <router-link
                :to="{ name: 'shop', query: { brand: m.id } }"
                class="inline-block rounded-full border border-white/20 px-4 py-1.5 text-sm transition hover:border-[color:var(--ms-glow)] hover:text-[color:var(--ms-glow)]"
              >{{ m.name }}</router-link>
            </li>
          </ul>
        </div>

        <!-- Téléphone dessiné en CSS : aucun visuel à charger -->
        <div class="hidden justify-center lg:flex" aria-hidden="true">
          <div class="ms-phone">
            <div class="ms-screen">
              <span class="ms-notch"></span>
              <span class="text-6xl font-bold">M</span>
              <span class="mt-2 text-sm tracking-[0.35em]">MASTERSCREEN</span>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- Comment commander -->
    <section class="border-b border-divider">
      <ol class="mx-auto grid max-w-7xl gap-6 px-4 py-8 sm:grid-cols-3 sm:px-6 lg:px-8">
        <li v-for="(etape, i) in etapes" :key="etape.titre" class="flex gap-4">
          <span class="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[color:var(--ms-night)] font-bold text-white">{{ i + 1 }}</span>
          <div>
            <h2 class="text-base">{{ etape.titre }}</h2>
            <p class="text-sm text-neutral-700">{{ etape.texte }}</p>
          </div>
        </li>
      </ol>
    </section>

    <!-- Catalogue -->
    <section class="py-14">
      <div class="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div class="mb-8 flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 class="text-3xl">Écrans disponibles</h2>
            <p v-if="total" class="mt-1 text-neutral-600">{{ total }} références au catalogue</p>
          </div>
          <router-link to="/shop" class="btn btn-secondary">Tout le catalogue</router-link>
        </div>

        <ProductGridSkeleton v-if="chargement" />
        <p v-else-if="erreur" class="text-neutral-700">
          Le catalogue ne répond pas pour le moment. Rechargez la page.
        </p>
        <div v-else class="grid grid-cols-2 gap-3 sm:gap-6 md:grid-cols-3 lg:grid-cols-4">
          <ProductCard v-for="p in produits" :key="p.id" :product="p" />
        </div>
      </div>
    </section>

    <!-- Commande rapide -->
    <section class="mx-auto max-w-7xl px-4 pb-16 sm:px-6 lg:px-8">
      <div class="ms-hero flex flex-wrap items-center justify-between gap-4 rounded-3xl px-6 py-8 text-white sm:px-10">
        <div>
          <h2 class="text-2xl">Plusieurs écrans à commander ?</h2>
          <p class="mt-1 text-[#b9c0d6]">Passez par la commande rapide.</p>
        </div>
        <router-link to="/commande-rapide" class="btn btn-primary px-5 py-3">Commande rapide</router-link>
      </div>
    </section>
  </div>
</template>

<script setup>
import { computed, inject, ref } from 'vue'
import { useRouter } from 'vue-router'
import api from '@/api/axios'
import { useBrandStore } from '@/stores/brandStore'
import ProductCard from '@/components/product/ProductCard.vue'
import ProductGridSkeleton from '@/components/ui/ProductGridSkeleton.vue'

const router = useRouter()
const config = inject('shopConfig', {})
const brandStore = useBrandStore()

const bandeau = computed(() => {
  const e = config?.ecommerce
  return e && String(e.promo_banner_enabled) === 'true' ? e.promo_banner : ''
})

const marques = computed(() =>
  [...(brandStore.brands ?? [])].sort((a, b) => (b.products_count ?? 0) - (a.products_count ?? 0)),
)

const etapes = [
  { titre: 'Cherchez', texte: 'Par marque, modèle ou référence.' },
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

api.get('/products', { params: { per_page: 12 } })
  .then(({ data }) => {
    produits.value = Array.isArray(data) ? data : (data?.data ?? [])
    total.value = data?.total ?? 0
  })
  .catch(() => { erreur.value = true })
  .finally(() => { chargement.value = false })

brandStore.fetchBrands()
</script>

<style scoped>
.ms-hero {
  background:
    radial-gradient(60rem 30rem at 85% -10%, rgb(56 214 245 / 0.22), transparent 60%),
    radial-gradient(40rem 25rem at -5% 110%, rgb(236 48 19 / 0.28), transparent 60%),
    #0b1020;
}
.ms-phone {
  width: 15rem;
  aspect-ratio: 9 / 18;
  padding: 0.6rem;
  border-radius: 2.4rem;
  background: linear-gradient(145deg, #2a3352, #070a14);
  box-shadow: 0 40px 80px rgb(0 0 0 / 0.55), 0 0 60px rgb(56 214 245 / 0.18);
  transform: rotate(6deg);
}
.ms-screen {
  position: relative;
  display: flex;
  height: 100%;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  border-radius: 1.9rem;
  background: linear-gradient(160deg, #ec3013 0%, #7b1d6f 45%, #0f6f9a 100%);
}
.ms-notch {
  position: absolute;
  top: 0.7rem;
  width: 4.5rem;
  height: 1.1rem;
  border-radius: 999px;
  background: #070a14;
}
</style>
