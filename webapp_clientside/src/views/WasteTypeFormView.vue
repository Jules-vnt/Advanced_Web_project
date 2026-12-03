<template>
  <div>
    <PageHeader
      :title="isNew ? 'New waste type' : 'Edit waste type'"
      :description="isNew ? 'Add a waste type to the database.' : form && form.label"
      :image="section.image"
      :image-alt="section.imageAlt"
    />

    <div class="container pb-5">
      <router-link :to="backTo" class="back-link">
        <i class="bi bi-arrow-left" aria-hidden="true"></i> Back
      </router-link>

      <div v-if="loading" class="text-center text-muted py-5">
        <div class="spinner-border" role="status" aria-hidden="true"></div>
      </div>

      <div v-if="error" class="alert alert-danger" role="alert">
        <i class="bi bi-exclamation-triangle" aria-hidden="true"></i> {{ error }}
      </div>

      <EntityForm v-if="form" :cancel-to="backTo" @submit="submitForm">
        <div class="col-md-8">
          <label for="wt-label" class="form-label">Label</label>
          <input id="wt-label" v-model="form.label" type="text" class="form-control" maxlength="80" required />
        </div>
        <div class="col-md-4">
          <label for="wt-category" class="form-label">Category</label>
          <select id="wt-category" v-model="form.category" class="form-select" required>
            <option value="" disabled>Choose…</option>
            <option v-for="(icon, category) in categories" :key="category" :value="category">
              {{ category }}
            </option>
          </select>
        </div>
        <div class="col-md-4">
          <label for="wt-price" class="form-label">Price per ton (€)</label>
          <input id="wt-price" v-model.number="form.price_per_ton" type="number" min="0" step="0.01" class="form-control" />
        </div>
        <div class="col-md-4">
          <label for="wt-color" class="form-label">Colour code</label>
          <input id="wt-color" v-model="form.color_code" type="color" class="form-control form-control-color w-100" />
        </div>
        <div class="col-md-4 d-flex align-items-end">
          <div class="form-check form-switch mb-2">
            <input id="wt-recyclable" v-model="form.is_recyclable" type="checkbox" class="form-check-input" role="switch" />
            <label for="wt-recyclable" class="form-check-label">Recyclable</label>
          </div>
        </div>
      </EntityForm>

      <p v-else-if="!loading && !error" class="text-muted">There is no waste type with the ID {{ $route.params.id }}.</p>
    </div>
  </div>
</template>

<script>
import sections from '@/sections'
import PageHeader from '@/components/PageHeader.vue'
import EntityForm from '@/components/EntityForm.vue'
import wasteCategories from '@/enums/wasteCategories'
// New: POST /api/waste-types - Edit: GET then PUT /api/waste-types/:id
import { wasteTypesApi } from '@/services/api'

// Colour proposed when the waste type has none yet (the app's green)
const DEFAULT_COLOR = '#2f5d43'

export default {
  name: 'WasteTypeFormView',
  components: { PageHeader, EntityForm },
  data() {
    return {
      section: sections.find((s) => s.name === 'waste-types'),
      categories: wasteCategories,
      form: null,
      loading: false,
      error: null
    }
  },
  computed: {
    isNew() {
      return !this.$route.params.id
    },
    backTo() {
      return this.isNew ? '/waste-types' : `/waste-types/${this.$route.params.id}`
    }
  },
  methods: {
    async getData() {
      if (this.isNew) {
        this.form = {
          label: '',
          category: '',
          is_recyclable: true,
          price_per_ton: 0,
          color_code: DEFAULT_COLOR
        }
        return
      }
      this.loading = true
      try {
        const wasteType = await wasteTypesApi.getById(this.$route.params.id)
        // Only the editable columns (not the totals)
        this.form = {
          label: wasteType.label,
          category: wasteType.category,
          is_recyclable: !!wasteType.is_recyclable,
          price_per_ton: wasteType.price_per_ton,
          color_code: wasteType.color_code || DEFAULT_COLOR
        }
      } catch (err) {
        if (err.status !== 404) {
          this.error = err.message
        }
        this.form = null
      } finally {
        this.loading = false
      }
    },
    async submitForm() {
      this.error = null
      try {
        const saved = this.isNew
          ? await wasteTypesApi.create(this.form)
          : await wasteTypesApi.update(this.$route.params.id, this.form)
        this.$router.push(`/waste-types/${saved.waste_type_id}`)
      } catch (err) {
        // e.g. 400 "The label is required"
        this.error = err.message
      }
    }
  },
  created() {
    this.getData()
  }
}
</script>
