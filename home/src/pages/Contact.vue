<script setup lang="ts">
import { reactive, ref } from 'vue';
import { api, settings, whatsappLink } from '../lib/api';
import { applyFieldErrors } from '@albayan/shared';
import PageHero from '../components/PageHero.vue';
import CtaBand from '../components/CtaBand.vue';

const faqs = [
  { q: 'Apakah konsultasi awal dikenakan biaya?', a: 'Biaya konsultasi disesuaikan dengan ruang lingkup permasalahan. Sampaikan kebutuhan Anda terlebih dahulu untuk mendapatkan penjelasan mengenai skema biaya.' },
  { q: 'Bagaimana kerahasiaan informasi saya?', a: 'Setiap informasi yang Anda sampaikan kepada kami dijaga kerahasiaannya sesuai kode etik profesi advokat dan peraturan yang berlaku.' },
  { q: 'Apakah bisa konsultasi secara online?', a: 'Ya. Konsultasi dapat dilakukan secara tatap muka di kantor atau melalui sarana komunikasi daring sesuai kesepakatan dengan tim kami.' },
  { q: 'Berapa lama proses penyelesaian perkara?', a: 'Durasi bergantung pada jenis, kompleksitas, dan forum penyelesaian sengketa. Kami akan memberikan perkiraan waktu setelah analisis awal.' },
];

const blank = () => ({ name: '', email: '', phone: '', subject: '', message: '', website: '' });
const form = reactive(blank());
const sending = ref(false);
const done = ref('');
const error = ref('');
const fieldErrors = ref<Record<string, string>>({});

async function submit() {
  sending.value = true; done.value = ''; error.value = ''; fieldErrors.value = {};
  try {
    done.value = (await api.contact({ ...form })).message;
    Object.assign(form, blank());
  } catch (e) {
    error.value = applyFieldErrors(e, fieldErrors.value, 'Terjadi kesalahan. Silakan coba lagi.');
  } finally { sending.value = false; }
}
</script>

<template>
  <PageHero title="Kontak" lead="Sampaikan permasalahan hukum Anda. Tim kami akan menghubungi Anda secepatnya." />
  <section class="section wrap contact-grid">
    <aside class="info-card" data-reveal>
      <h2 style="font-size:22px">Informasi Kantor</h2>
      <dl>
        <dt>ALAMAT</dt><dd>{{ settings.address || '-' }}</dd>
        <template v-if="settings.phone"><dt>TELEPON</dt><dd><a :href="`tel:${settings.phone}`">{{ settings.phone }}</a></dd></template>
        <template v-if="settings.email"><dt>EMAIL</dt><dd><a :href="`mailto:${settings.email}`">{{ settings.email }}</a></dd></template>
      </dl>
      <div class="actions">
        <a class="btn" :href="whatsappLink()" target="_blank" rel="noopener">Hubungi via WhatsApp →</a>
        <a v-if="settings.mapUrl" class="btn outline" :href="settings.mapUrl" target="_blank" rel="noopener">Lokasi Kantor</a>
      </div>
    </aside>

    <form class="form" novalidate @submit.prevent="submit" data-reveal>
      <Transition name="fade-alert">
        <div v-if="done" class="alert ok" role="status">{{ done }}</div>
      </Transition>
      <Transition name="fade-alert">
        <div v-if="error" class="alert bad" role="alert">{{ error }}</div>
      </Transition>
      <div class="row2">
        <div class="field"><label for="name">Nama lengkap *</label><input id="name" v-model="form.name" class="input" autocomplete="name" required /><div v-if="fieldErrors.name" class="err">{{ fieldErrors.name }}</div></div>
        <div class="field"><label for="email">Email *</label><input id="email" v-model="form.email" class="input" type="email" autocomplete="email" required /><div v-if="fieldErrors.email" class="err">{{ fieldErrors.email }}</div></div>
      </div>
      <div class="row2">
        <div class="field"><label for="phone">No. telepon / WhatsApp</label><input id="phone" v-model="form.phone" class="input" type="tel" autocomplete="tel" /><div v-if="fieldErrors.phone" class="err">{{ fieldErrors.phone }}</div></div>
        <div class="field"><label for="subject">Subjek</label><input id="subject" v-model="form.subject" class="input" /></div>
      </div>
      <div class="field"><label for="message">Pesan *</label><textarea id="message" v-model="form.message" class="textarea" required></textarea><div v-if="fieldErrors.message" class="err">{{ fieldErrors.message }}</div></div>
      <div class="hp" aria-hidden="true"><label>Website <input v-model="form.website" tabindex="-1" autocomplete="off" /></label></div>
      <button class="btn" type="submit" :disabled="sending" style="justify-self:start">{{ sending ? 'Mengirim…' : 'Kirim Pesan →' }}</button>
    </form>
  </section>

  <section class="section wrap">
    <div class="sec-head center" data-reveal>
      <div class="kicker">— PERTANYAAN UMUM</div>
      <h2>Hal yang Sering Ditanyakan</h2>
    </div>
    <div class="faq-grid">
      <article v-for="(f, i) in faqs" :key="f.q" class="faq-card" data-reveal :style="{ '--i': i }">
        <h3>{{ f.q }}</h3>
        <p>{{ f.a }}</p>
      </article>
    </div>
  </section>
  <CtaBand />
</template>
