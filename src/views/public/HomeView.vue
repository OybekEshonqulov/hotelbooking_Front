<template>
  <div class="home-root">

    <!-- ═══════════════════════════════════════════
         HERO SECTION — full screen with parallax
    ═══════════════════════════════════════════ -->
    <section class="hero" ref="heroRef">
      <!-- Parallax background -->
      <div class="hero-bg" :style="{ transform: `translateY(${parallaxY}px)` }">
        <img :src="heroImage" alt="Luxury hotel" class="hero-bg-img" />
        <div class="hero-overlay"></div>
      </div>

      <!-- Floating particles -->
      <div class="particles">
        <div v-for="p in particles" :key="p.id" class="particle"
          :style="{ left: p.x + '%', top: p.y + '%', width: p.s + 'px', height: p.s + 'px', animationDelay: p.d + 's', animationDuration: p.dur + 's' }">
        </div>
      </div>

      <!-- Hero content -->
      <div class="hero-content">
        <div class="hero-eyebrow" :class="{ 'animate-in': heroVisible }">
          <span class="eyebrow-line"></span>
          <span>Premium Stays · Uzbekistan</span>
          <span class="eyebrow-line"></span>
        </div>

        <h1 class="hero-title" :class="{ 'animate-in': heroVisible }">
          <span class="title-line">Where Every</span>
          <span class="title-line title-gold">Moment</span>
          <span class="title-line">Becomes Memory</span>
        </h1>

        <p class="hero-desc" :class="{ 'animate-in': heroVisible }">
          Discover handpicked luxury hotels & boutique hostels across Uzbekistan's most enchanting destinations.
        </p>

        <div class="hero-actions" :class="{ 'animate-in': heroVisible }">
          <RouterLink :to="{ name: 'public-properties' }" class="btn-hero-primary">
            <span>Explore Stays</span>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/></svg>
          </RouterLink>
          <RouterLink :to="{ name: 'login' }" class="btn-hero-secondary">Admin Panel</RouterLink>
        </div>

        <!-- Scroll indicator -->
        <div class="scroll-hint" :class="{ 'animate-in': heroVisible }">
          <div class="scroll-mouse">
            <div class="scroll-wheel"></div>
          </div>
          <span>Scroll to discover</span>
        </div>
      </div>

      <!-- Floating stats -->
      <div class="hero-stats" :class="{ 'animate-in': heroVisible }">
        <div class="stat-card" v-for="s in stats" :key="s.label">
          <div class="stat-num">{{ s.num }}</div>
          <div class="stat-label">{{ s.label }}</div>
        </div>
      </div>
    </section>

    <!-- ═══════════════════════════════════════════
         SEARCH BAR
    ═══════════════════════════════════════════ -->
    <section class="search-section" ref="searchRef">
      <div class="search-bar" :class="{ 'search-visible': searchVisible }">
        <div class="search-field">
          <svg class="search-icon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
          <input v-model="search" type="text" placeholder="Destination, hotel name..." class="search-input" @keyup.enter="goSearch" />
        </div>
        <div class="search-divider"></div>
        <div class="search-field">
          <svg class="search-icon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>
          <input v-model="checkIn" type="date" class="search-input" />
        </div>
        <div class="search-divider"></div>
        <div class="search-field">
          <svg class="search-icon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>
          <input v-model="checkOut" type="date" class="search-input" />
        </div>
        <div class="search-divider"></div>
        <div class="search-field search-field--sm">
          <svg class="search-icon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>
          <input v-model.number="guests" type="number" min="1" max="20" class="search-input" placeholder="Guests" />
        </div>
        <button class="search-btn" @click="goSearch">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
          Search
        </button>
      </div>
    </section>

    <!-- ═══════════════════════════════════════════
         DESTINATIONS MARQUEE
    ═══════════════════════════════════════════ -->
    <section class="marquee-section">
      <div class="marquee-track">
        <div class="marquee-inner">
          <span v-for="d in [...destinations, ...destinations]" :key="d + Math.random()" class="marquee-item">
            <span class="marquee-dot">◆</span> {{ d }}
          </span>
        </div>
      </div>
    </section>

    <!-- ═══════════════════════════════════════════
         FEATURED PROPERTIES
    ═══════════════════════════════════════════ -->
    <section class="featured-section" ref="featuredRef">
      <div class="section-container">
        <div class="section-head" :class="{ 'section-head--visible': featuredVisible }">
          <div class="section-eyebrow">Featured Properties</div>
          <h2 class="section-title">Curated for the<br><em>discerning traveller</em></h2>
          <RouterLink :to="{ name: 'public-properties' }" class="view-all-btn">
            View all
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/></svg>
          </RouterLink>
        </div>

        <div class="cards-grid">
          <RouterLink
            v-for="(card, i) in showcaseCards"
            :key="card.title"
            :to="{ name: 'public-properties', query: card.query }"
            class="prop-card"
            :class="{ 'prop-card--visible': featuredVisible, 'prop-card--featured': i === 0 }"
            :style="{ transitionDelay: (i * 120) + 'ms' }"
          >
            <div class="card-img-wrap">
              <img :src="card.image" :alt="card.title" class="card-img" />
              <div class="card-img-overlay"></div>
              <div class="card-top-badges">
                <span class="card-type-badge">{{ card.type }}</span>
                <span class="card-rating">★ {{ card.rating }}</span>
              </div>
              <div class="card-hover-cta">View Property →</div>
            </div>
            <div class="card-body">
              <div class="card-location">
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>
                {{ card.location }}
              </div>
              <div class="card-title">{{ card.title }}</div>
              <div class="card-footer">
                <div>
                  <div class="card-price-label">Starting from</div>
                  <div class="card-price">{{ card.price }}</div>
                </div>
                <div class="card-arrow">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/></svg>
                </div>
              </div>
            </div>
          </RouterLink>
        </div>
      </div>
    </section>

    <!-- ═══════════════════════════════════════════
         WHY US — horizontal scroll features
    ═══════════════════════════════════════════ -->
    <section class="why-section" ref="whyRef">
      <div class="section-container">
        <div class="why-head" :class="{ 'why-head--visible': whyVisible }">
          <div class="section-eyebrow">Why Book With Us</div>
          <h2 class="section-title">The luxury experience<br><em>starts here</em></h2>
        </div>
        <div class="features-grid">
          <div
            v-for="(f, i) in features"
            :key="f.title"
            class="feature-card"
            :class="{ 'feature-card--visible': whyVisible }"
            :style="{ transitionDelay: (i * 100) + 'ms' }"
          >
            <div class="feature-icon-wrap">
              <span class="feature-icon" v-html="f.icon"></span>
            </div>
            <div class="feature-num">0{{ i + 1 }}</div>
            <h3 class="feature-title">{{ f.title }}</h3>
            <p class="feature-desc">{{ f.desc }}</p>
          </div>
        </div>
      </div>
    </section>

    <!-- ═══════════════════════════════════════════
         CTA BANNER
    ═══════════════════════════════════════════ -->
    <section class="cta-section" ref="ctaRef">
      <div class="cta-inner" :class="{ 'cta-visible': ctaVisible }">
        <div class="cta-bg">
          <img :src="heroImage" alt="" class="cta-bg-img" />
          <div class="cta-overlay"></div>
        </div>
        <div class="cta-content">
          <div class="section-eyebrow cta-eyebrow">Ready to explore?</div>
          <h2 class="cta-title">Find Your Perfect Stay<br>Across Uzbekistan</h2>
          <div class="cta-btns">
            <RouterLink :to="{ name: 'public-properties' }" class="btn-hero-primary">
              Browse All Properties
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/></svg>
            </RouterLink>
            <RouterLink :to="{ name: 'login' }" class="btn-hero-secondary">Hotel Management →</RouterLink>
          </div>
        </div>
      </div>
    </section>

  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref } from 'vue'
import { useRouter, RouterLink } from 'vue-router'
import { useUiStore } from '@/stores/ui'
import { toIsoDate } from '@/utils/format'
import heroDark from '@/assets/redesign/hero-dark.jpg'
import heroLight from '@/assets/redesign/hero-light.jpg'
import detailDark from '@/assets/redesign/detail-dark.jpg'
import detailLight from '@/assets/redesign/detail-light.jpg'

const router = useRouter()
const ui = useUiStore()

const search = ref('')
const checkIn = ref(toIsoDate(new Date()))
const checkOut = ref(toIsoDate(new Date(Date.now() + 86400000)))
const guests = ref(2)

const heroImage = computed(() => ui.theme === 'dark' ? heroDark : heroLight)
const showcaseImage = computed(() => ui.theme === 'dark' ? detailDark : detailLight)

// Parallax
const parallaxY = ref(0)
const heroRef = ref<HTMLElement | null>(null)
const heroVisible = ref(false)
const searchVisible = ref(false)
const featuredVisible = ref(false)
const whyVisible = ref(false)
const ctaVisible = ref(false)

const searchRef = ref<HTMLElement | null>(null)
const featuredRef = ref<HTMLElement | null>(null)
const whyRef = ref<HTMLElement | null>(null)
const ctaRef = ref<HTMLElement | null>(null)

// Particles
const particles = Array.from({ length: 18 }, (_, i) => ({
  id: i,
  x: Math.random() * 100,
  y: Math.random() * 100,
  s: Math.random() * 3 + 1,
  d: Math.random() * 4,
  dur: Math.random() * 6 + 6,
}))

const stats = [
  { num: '200+', label: 'Properties' },
  { num: '4.9★', label: 'Avg Rating' },
  { num: '50K+', label: 'Happy Guests' },
]

const destinations = ['Tashkent', 'Samarkand', 'Bukhara', 'Khiva', 'Fergana', 'Namangan', 'Andijan', 'Nukus']

const showcaseCards = computed(() => [
  { title: 'The Celestia Grand Hotel', location: 'Tashkent, Uzbekistan', type: 'Hotel', price: '$185 / night', rating: '4.8', image: heroImage.value, query: { city: 'Tashkent', type: 1 } },
  { title: 'Wander Nest Hostel', location: 'Samarkand, Uzbekistan', type: 'Hostel', price: '$24 / night', rating: '4.6', image: showcaseImage.value, query: { city: 'Samarkand', type: 2 } },
  { title: 'Azure Bay Resort', location: 'Bukhara, Uzbekistan', type: 'Hotel', price: '$212 / night', rating: '4.9', image: detailLight, query: { city: 'Bukhara', type: 1 } },
])

const features = [
  { icon: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>', title: 'Best Rate Guarantee', desc: 'We match any price. Book with confidence knowing you always get the best deal available.' },
  { icon: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>', title: '24/7 Support', desc: 'Our dedicated team is available around the clock to assist with any questions or changes.' },
  { icon: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/></svg>', title: 'Handpicked Properties', desc: 'Every listing is personally verified for quality, comfort, and authentic luxury experience.' },
  { icon: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="3" width="20" height="14" rx="2"/><line x1="8" y1="21" x2="16" y2="21"/><line x1="12" y1="17" x2="12" y2="21"/></svg>', title: 'Instant Confirmation', desc: 'Get immediate booking confirmation with all details sent directly to your inbox.' },
]

function goSearch() {
  router.push({ name: 'public-properties', query: { search: search.value || undefined, checkIn: checkIn.value || undefined, checkOut: checkOut.value || undefined, guests: guests.value || undefined } })
}

// Intersection Observer
function makeObserver(setter: (v: boolean) => void, threshold = 0.15) {
  return new IntersectionObserver((entries) => { if (entries[0].isIntersecting) setter(true) }, { threshold })
}

let observers: IntersectionObserver[] = []

function onScroll() {
  parallaxY.value = window.scrollY * 0.35
}

onMounted(() => {
  setTimeout(() => { heroVisible.value = true }, 100)

  window.addEventListener('scroll', onScroll, { passive: true })

  const pairs: [HTMLElement | null, (v: boolean) => void][] = [
    [searchRef.value, (v) => searchVisible.value = v],
    [featuredRef.value, (v) => featuredVisible.value = v],
    [whyRef.value, (v) => whyVisible.value = v],
    [ctaRef.value, (v) => ctaVisible.value = v],
  ]
  for (const [el, setter] of pairs) {
    if (!el) continue
    const obs = makeObserver(setter)
    obs.observe(el)
    observers.push(obs)
  }
})

onUnmounted(() => {
  window.removeEventListener('scroll', onScroll)
  observers.forEach(o => o.disconnect())
})
</script>

<style scoped>
/* ══ ROOT ══ */
.home-root { overflow-x: hidden; }

/* ══ HERO ══ */
.hero {
  position: relative;
  height: 100vh;
  min-height: 680px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  overflow: hidden;
}
.hero-bg {
  position: absolute;
  inset: -20%;
  will-change: transform;
}
.hero-bg-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}
.hero-overlay {
  position: absolute;
  inset: 0;
  background: linear-gradient(
    135deg,
    rgba(7, 11, 18, 0.82) 0%,
    rgba(7, 11, 18, 0.65) 50%,
    rgba(7, 11, 18, 0.78) 100%
  );
}

/* Particles */
.particles { position: absolute; inset: 0; pointer-events: none; }
.particle {
  position: absolute;
  border-radius: 50%;
  background: rgba(200, 155, 60, 0.6);
  animation: float-up linear infinite;
}
@keyframes float-up {
  0%   { transform: translateY(0) scale(1);   opacity: 0; }
  10%  { opacity: 1; }
  90%  { opacity: 1; }
  100% { transform: translateY(-120vh) scale(0.3); opacity: 0; }
}

/* Hero content */
.hero-content {
  position: relative;
  z-index: 2;
  text-align: center;
  padding: 0 1.5rem;
  max-width: 860px;
}
.hero-eyebrow {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 12px;
  font-size: 11px;
  font-weight: 600;
  letter-spacing: 0.28em;
  text-transform: uppercase;
  color: #c89b3c;
  margin-bottom: 1.5rem;
  opacity: 0;
  transform: translateY(20px);
  transition: all 0.8s cubic-bezier(.34,1.56,.64,1);
}
.hero-eyebrow.animate-in { opacity: 1; transform: none; }
.eyebrow-line {
  display: block;
  width: 40px;
  height: 1px;
  background: linear-gradient(90deg, transparent, #c89b3c, transparent);
}

.hero-title {
  display: flex;
  flex-direction: column;
  font-family: 'Iowan Old Style', 'Palatino Linotype', Georgia, serif;
  font-size: clamp(2.8rem, 7vw, 5.5rem);
  font-weight: 400;
  line-height: 1.08;
  color: #fff;
  margin-bottom: 1.5rem;
  opacity: 0;
  transform: translateY(30px);
  transition: all 1s cubic-bezier(.34,1.56,.64,1) 0.15s;
}
.hero-title.animate-in { opacity: 1; transform: none; }
.title-gold {
  color: #c89b3c;
  font-style: italic;
}

.hero-desc {
  font-size: 1.05rem;
  line-height: 1.75;
  color: rgba(255,255,255,0.7);
  max-width: 540px;
  margin: 0 auto 2rem;
  opacity: 0;
  transform: translateY(20px);
  transition: all 0.9s ease 0.3s;
}
.hero-desc.animate-in { opacity: 1; transform: none; }

.hero-actions {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 14px;
  flex-wrap: wrap;
  opacity: 0;
  transform: translateY(20px);
  transition: all 0.9s ease 0.45s;
}
.hero-actions.animate-in { opacity: 1; transform: none; }

/* Buttons */
.btn-hero-primary {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 14px 28px;
  background: linear-gradient(135deg, #c89b3c, #e9c66a);
  color: #07110c;
  border-radius: 50px;
  font-size: 14px;
  font-weight: 700;
  letter-spacing: 0.02em;
  text-decoration: none;
  transition: all .3s;
  box-shadow: 0 8px 30px rgba(200,155,60,.35);
}
.btn-hero-primary:hover {
  transform: translateY(-3px);
  box-shadow: 0 14px 40px rgba(200,155,60,.45);
}
.btn-hero-secondary {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 13px 26px;
  background: rgba(255,255,255,.1);
  color: #fff;
  border: 1.5px solid rgba(255,255,255,.25);
  border-radius: 50px;
  font-size: 14px;
  font-weight: 500;
  text-decoration: none;
  backdrop-filter: blur(8px);
  transition: all .3s;
}
.btn-hero-secondary:hover {
  background: rgba(255,255,255,.18);
  border-color: rgba(255,255,255,.5);
  transform: translateY(-2px);
}

/* Scroll hint */
.scroll-hint {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  margin-top: 3rem;
  font-size: 11px;
  letter-spacing: 0.15em;
  color: rgba(255,255,255,.4);
  opacity: 0;
  transition: opacity 1s ease 0.8s;
}
.scroll-hint.animate-in { opacity: 1; }
.scroll-mouse {
  width: 22px;
  height: 36px;
  border: 1.5px solid rgba(255,255,255,.3);
  border-radius: 12px;
  display: flex;
  justify-content: center;
  padding-top: 5px;
}
.scroll-wheel {
  width: 3px;
  height: 7px;
  background: rgba(255,255,255,.5);
  border-radius: 2px;
  animation: scroll-bounce 1.8s ease infinite;
}
@keyframes scroll-bounce {
  0%, 100% { transform: translateY(0); opacity: 1; }
  50%       { transform: translateY(8px); opacity: .3; }
}

/* Hero stats */
.hero-stats {
  position: absolute;
  bottom: 2.5rem;
  right: 3rem;
  display: flex;
  flex-direction: column;
  gap: 8px;
  z-index: 2;
  opacity: 0;
  transform: translateX(20px);
  transition: all 1s ease 0.6s;
}
.hero-stats.animate-in { opacity: 1; transform: none; }
.stat-card {
  background: rgba(255,255,255,.07);
  border: 1px solid rgba(200,155,60,.25);
  border-radius: 12px;
  padding: 10px 16px;
  text-align: right;
  backdrop-filter: blur(10px);
}
.stat-num { font-size: 1.3rem; font-weight: 700; color: #c89b3c; line-height: 1; }
.stat-label { font-size: 10px; letter-spacing: .12em; text-transform: uppercase; color: rgba(255,255,255,.5); margin-top: 2px; }

@media (max-width: 640px) {
  .hero-stats { display: none; }
}

/* ══ SEARCH ══ */
.search-section {
  padding: 0 1.5rem;
  margin-top: -36px;
  position: relative;
  z-index: 10;
  max-width: 1100px;
  margin-left: auto;
  margin-right: auto;
}
.search-bar {
  display: flex;
  align-items: center;
  background: rgba(255,252,246,.96);
  border: 1.5px solid rgba(200,155,60,.3);
  border-radius: 20px;
  padding: 8px;
  box-shadow: 0 20px 60px rgba(0,0,0,.18);
  backdrop-filter: blur(20px);
  opacity: 0;
  transform: translateY(16px);
  transition: all .7s cubic-bezier(.34,1.56,.64,1);
  gap: 4px;
  flex-wrap: wrap;
}
.search-bar.search-visible { opacity: 1; transform: none; }
.search-field {
  display: flex;
  align-items: center;
  gap: 8px;
  flex: 1;
  min-width: 140px;
  padding: 8px 12px;
}
.search-field--sm { min-width: 100px; flex: 0 1 110px; }
.search-icon { color: #c89b3c; flex-shrink: 0; }
.search-input {
  background: none;
  border: none;
  outline: none;
  font-size: 13px;
  color: #1e293b;
  width: 100%;
  font-family: inherit;
}
.search-input::placeholder { color: #94a3b8; }
.search-divider { width: 1px; height: 28px; background: rgba(200,155,60,.2); flex-shrink: 0; }
.search-btn {
  display: flex;
  align-items: center;
  gap: 7px;
  padding: 12px 22px;
  background: linear-gradient(135deg, #c89b3c, #e9c66a);
  color: #07110c;
  border: none;
  border-radius: 14px;
  font-size: 14px;
  font-weight: 700;
  cursor: pointer;
  white-space: nowrap;
  transition: all .25s;
  font-family: inherit;
}
.search-btn:hover { transform: translateY(-2px); box-shadow: 0 8px 24px rgba(200,155,60,.35); }

/* ══ MARQUEE ══ */
.marquee-section {
  margin: 2.5rem 0;
  overflow: hidden;
  border-top: 1px solid rgba(200,155,60,.12);
  border-bottom: 1px solid rgba(200,155,60,.12);
  padding: 12px 0;
}
.marquee-track { position: relative; overflow: hidden; }
.marquee-inner {
  display: flex;
  gap: 0;
  animation: marquee-scroll 22s linear infinite;
  white-space: nowrap;
}
@keyframes marquee-scroll {
  from { transform: translateX(0); }
  to   { transform: translateX(-50%); }
}
.marquee-item {
  display: inline-flex;
  align-items: center;
  gap: 10px;
  font-size: 12px;
  font-weight: 600;
  letter-spacing: 0.18em;
  text-transform: uppercase;
  color: #916822;
  padding: 0 2rem;
}
.marquee-dot { font-size: 7px; color: #c89b3c; }

/* ══ SECTIONS COMMON ══ */
.section-container {
  max-width: 1200px;
  margin: 0 auto;
  padding: 0 1.5rem;
}
.section-eyebrow {
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 0.28em;
  text-transform: uppercase;
  color: #c89b3c;
  margin-bottom: 12px;
}
.section-title {
  font-family: 'Iowan Old Style', 'Palatino Linotype', Georgia, serif;
  font-size: clamp(2rem, 4vw, 3rem);
  font-weight: 400;
  color: #0f172a;
  line-height: 1.15;
}
.section-title em { font-style: italic; color: #916822; }

/* ══ FEATURED ══ */
.featured-section { padding: 4rem 0 5rem; }
.section-head {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  margin-bottom: 2.5rem;
  flex-wrap: wrap;
  gap: 1rem;
  opacity: 0;
  transform: translateY(24px);
  transition: all .7s ease;
}
.section-head--visible { opacity: 1; transform: none; }
.view-all-btn {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-size: 13px;
  font-weight: 600;
  color: #916822;
  text-decoration: none;
  border-bottom: 1.5px solid rgba(200,155,60,.4);
  padding-bottom: 2px;
  transition: all .2s;
  white-space: nowrap;
}
.view-all-btn:hover { color: #c89b3c; border-color: #c89b3c; }

/* Cards grid */
.cards-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 1.25rem;
}
@media (max-width: 900px) { .cards-grid { grid-template-columns: repeat(2, 1fr); } }
@media (max-width: 560px) { .cards-grid { grid-template-columns: 1fr; } }

.prop-card {
  border-radius: 20px;
  overflow: hidden;
  background: #fff;
  border: 1.5px solid rgba(200,155,60,.15);
  text-decoration: none;
  color: inherit;
  opacity: 0;
  transform: translateY(32px);
  transition: opacity .6s ease, transform .6s cubic-bezier(.34,1.56,.64,1), box-shadow .3s, border-color .3s;
}
.prop-card--visible { opacity: 1; transform: none; }
.prop-card:hover {
  border-color: rgba(200,155,60,.4);
  box-shadow: 0 20px 60px rgba(0,0,0,.1);
  transform: translateY(-4px) !important;
}
.prop-card--featured { grid-row: span 1; }

.card-img-wrap { position: relative; aspect-ratio: 4/3; overflow: hidden; }
.card-img { width: 100%; height: 100%; object-fit: cover; transition: transform .6s ease; }
.prop-card:hover .card-img { transform: scale(1.06); }
.card-img-overlay {
  position: absolute;
  inset: 0;
  background: linear-gradient(to top, rgba(0,0,0,.6) 0%, transparent 50%);
}
.card-top-badges {
  position: absolute;
  top: 12px;
  left: 12px;
  right: 12px;
  display: flex;
  justify-content: space-between;
}
.card-type-badge {
  font-size: 10px;
  font-weight: 700;
  letter-spacing: .08em;
  text-transform: uppercase;
  background: rgba(200,155,60,.9);
  color: #07110c;
  padding: 4px 10px;
  border-radius: 20px;
}
.card-rating {
  font-size: 12px;
  font-weight: 700;
  background: rgba(0,0,0,.45);
  color: #fff;
  padding: 4px 10px;
  border-radius: 20px;
  backdrop-filter: blur(4px);
}
.card-hover-cta {
  position: absolute;
  bottom: 14px;
  left: 50%;
  transform: translateX(-50%) translateY(8px);
  background: rgba(200,155,60,.9);
  color: #07110c;
  font-size: 12px;
  font-weight: 700;
  padding: 6px 16px;
  border-radius: 20px;
  opacity: 0;
  transition: all .3s;
  white-space: nowrap;
}
.prop-card:hover .card-hover-cta { opacity: 1; transform: translateX(-50%) translateY(0); }

.card-body { padding: 16px 18px 18px; }
.card-location {
  display: flex;
  align-items: center;
  gap: 5px;
  font-size: 11px;
  color: #94a3b8;
  margin-bottom: 6px;
}
.card-title {
  font-family: 'Iowan Old Style', 'Palatino Linotype', Georgia, serif;
  font-size: 1.1rem;
  color: #0f172a;
  line-height: 1.3;
  margin-bottom: 12px;
}
.card-footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  border-top: 1px solid rgba(200,155,60,.12);
  padding-top: 12px;
}
.card-price-label { font-size: 10px; letter-spacing: .08em; text-transform: uppercase; color: #94a3b8; }
.card-price { font-size: 1rem; font-weight: 700; color: #916822; margin-top: 2px; }
.card-arrow {
  width: 34px;
  height: 34px;
  border-radius: 50%;
  border: 1.5px solid rgba(200,155,60,.3);
  display: flex;
  align-items: center;
  justify-content: center;
  color: #c89b3c;
  transition: all .25s;
}
.prop-card:hover .card-arrow {
  background: #c89b3c;
  color: #07110c;
  border-color: #c89b3c;
}

/* ══ WHY SECTION ══ */
.why-section { padding: 4rem 0 5rem; background: linear-gradient(180deg, #f8f4ec 0%, #fffdf8 100%); }
.why-head {
  text-align: center;
  margin-bottom: 3rem;
  opacity: 0;
  transform: translateY(24px);
  transition: all .7s ease;
}
.why-head--visible { opacity: 1; transform: none; }
.features-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 1.25rem;
}
@media (max-width: 900px) { .features-grid { grid-template-columns: repeat(2, 1fr); } }
@media (max-width: 500px) { .features-grid { grid-template-columns: 1fr; } }

.feature-card {
  background: #fff;
  border: 1.5px solid rgba(200,155,60,.15);
  border-radius: 18px;
  padding: 28px 22px;
  opacity: 0;
  transform: translateY(28px);
  transition: opacity .6s ease, transform .6s cubic-bezier(.34,1.56,.64,1), box-shadow .3s, border-color .3s;
}
.feature-card--visible { opacity: 1; transform: none; }
.feature-card:hover {
  border-color: rgba(200,155,60,.35);
  box-shadow: 0 12px 40px rgba(200,155,60,.1);
  transform: translateY(-3px) !important;
}
.feature-icon-wrap {
  width: 48px;
  height: 48px;
  border-radius: 14px;
  background: linear-gradient(135deg, rgba(200,155,60,.12), rgba(200,155,60,.06));
  border: 1px solid rgba(200,155,60,.2);
  display: flex;
  align-items: center;
  justify-content: center;
  color: #c89b3c;
  margin-bottom: 14px;
}
.feature-num {
  font-size: 11px;
  font-weight: 700;
  letter-spacing: .15em;
  color: #c89b3c;
  margin-bottom: 8px;
}
.feature-title { font-size: 1rem; font-weight: 700; color: #0f172a; margin-bottom: 8px; }
.feature-desc { font-size: 13px; line-height: 1.65; color: #64748b; }

/* ══ CTA ══ */
.cta-section { padding: 2rem 1.5rem 4rem; }
.cta-inner {
  position: relative;
  max-width: 1200px;
  margin: 0 auto;
  border-radius: 28px;
  overflow: hidden;
  min-height: 380px;
  display: flex;
  align-items: center;
  justify-content: center;
  opacity: 0;
  transform: scale(.97);
  transition: all .8s cubic-bezier(.34,1.56,.64,1);
}
.cta-visible { opacity: 1; transform: scale(1); }
.cta-bg { position: absolute; inset: 0; }
.cta-bg-img { width: 100%; height: 100%; object-fit: cover; }
.cta-overlay {
  position: absolute;
  inset: 0;
  background: linear-gradient(135deg, rgba(7,11,18,.88), rgba(7,11,18,.72));
}
.cta-content {
  position: relative;
  z-index: 2;
  text-align: center;
  padding: 3rem 2rem;
}
.cta-eyebrow { color: #c89b3c; }
.cta-title {
  font-family: 'Iowan Old Style', 'Palatino Linotype', Georgia, serif;
  font-size: clamp(1.8rem, 4vw, 3rem);
  font-weight: 400;
  color: #fff;
  margin: 0.75rem 0 2rem;
  line-height: 1.2;
}
.cta-btns { display: flex; align-items: center; justify-content: center; gap: 12px; flex-wrap: wrap; }
</style>
