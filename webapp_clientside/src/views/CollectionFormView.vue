<template>
  <div>
    <PageHeader
      :title="isNew ? 'New collection' : 'Edit collection #' + $route.params.id"
      :description="isNew ? 'Plan a new collection round.' : 'Change the details of this collection round.'"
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

      <!-- Rule 5b: the server answered 409, the driver already has a round that day -->
      <div v-if="driverWarning" class="alert alert-warning" role="alert">
        <p>
          <i class="bi bi-exclamation-circle" aria-hidden="true"></i>
          {{ driverWarning }} ({{ form.driver_name }}, {{ form.collection_date }}).
        </p>
        <button type="button" class="btn btn-sm btn-warning me-2" @click="saveAnyway">Save anyway</button>
        <button type="button" class="btn btn-sm btn-outline-secondary" @click="chooseAnotherDriver">
          Choose another driver
        </button>
      </div>

      <EntityForm v-if="form" :cancel-to="backTo" @submit="submitForm">
        <div class="col-md-4">
          <label for="col-date" class="form-label">Date</label>
          <!-- Rule 5a: no date in the past for a new round (the server checks it too) -->
          <input id="col-date" v-model="form.collection_date" type="date" class="form-control" :min="isNew ? today : null" required />
        </div>
        <div class="col-md-4">
          <label for="col-status" class="form-label">Status</label>
          <select id="col-status" v-model="form.status" class="form-select">
            <option v-for="(label, status) in statuses" :key="status" :value="status">
              {{ label }}
            </option>
          </select>
        </div>
        <div class="col-md-4">
          <label for="col-plate" class="form-label">Vehicle plate</label>
          <input id="col-plate" v-model="form.vehicle_plate" type="text" class="form-control" maxlength="15" placeholder="AB-123-CD" />
        </div>
        <div class="col-md-6">
          <label for="col-point" class="form-label">Collection point</label>
          <select id="col-point" v-model="form.point_id" class="form-select" required @change="pointChanged">
            <option :value="null" disabled>Choose…</option>
            <option v-for="p in points" :key="p.point_id" :value="p.point_id">
              {{ p.name }} ({{ p.city }})
            </option>
          </select>
        </div>
        <div class="col-md-6">
          <label for="col-center" class="form-label">Treatment center</label>
          <select id="col-center" v-model="form.center_id" class="form-select" required>
            <option :value="null" disabled>Choose…</option>
            <option v-for="c in activeCenters" :key="c.center_id" :value="c.center_id">
              {{ c.name }}
            </option>
          </select>
          <!-- Rule 4a: the chosen point is not linked to a treatment center -->
          <div v-if="pointWithoutCenter" class="form-text text-danger">
            This point has no treatment center: choose one
          </div>
        </div>
        <div class="col-md-6">
          <label for="col-driver" class="form-label">Driver</label>
          <input id="col-driver" ref="driverInput" v-model="form.driver_name" type="text" class="form-control" maxlength="100" />
        </div>

        <!-- collection_waste rows of this collection -->
        <fieldset class="col-12">
          <legend class="form-label fs-6">Waste collected</legend>
          <div v-for="(line, i) in form.wastes" :key="i" class="row g-2 align-items-center mb-2">
            <div class="col-md-5">
              <select v-model="line.waste_type_id" class="form-select" :aria-label="'Waste type of line ' + (i + 1)">
                <option :value="null" disabled>Waste type…</option>
                <option v-for="w in wasteTypes" :key="w.waste_type_id" :value="w.waste_type_id">
                  {{ w.label }}
                </option>
              </select>
            </div>
            <div class="col-md-3">
              <div class="input-group">
                <input v-model.number="line.quantity_kg" type="number" min="0.01" step="0.01" class="form-control" :aria-label="'Quantity of line ' + (i + 1)" />
                <span class="input-group-text">kg</span>
              </div>
            </div>
            <div class="col-md-2">
              <div class="form-check">
                <input :id="'col-sorted-' + i" v-model="line.is_sorted" type="checkbox" class="form-check-input" />
                <label :for="'col-sorted-' + i" class="form-check-label">Sorted</label>
              </div>
            </div>
            <div class="col-md-2 text-md-end">
              <button type="button" class="btn btn-sm btn-outline-danger" @click="removeLine(i)">
                <i class="bi bi-x-lg" aria-hidden="true"></i> Remove
              </button>
            </div>
          </div>
          <button type="button" class="btn btn-sm btn-outline-secondary" @click="addLine">
            <i class="bi bi-plus-lg" aria-hidden="true"></i> Add a waste line
          </button>
        </fieldset>
      </EntityForm>

      <p v-else-if="!loading && !error" class="text-muted">There is no collection with the ID {{ $route.params.id }}.</p>
    </div>
  </div>
</template>

<script>
import sections from '@/sections'
import PageHeader from '@/components/PageHeader.vue'
import EntityForm from '@/components/EntityForm.vue'
import collectionStatuses from '@/enums/collectionStatuses'
// New: POST /api/collections - Edit: GET then PUT /api/collections/:id
// The drop-down lists are filled with the points, centers and waste types of the database.
import { collectionsApi, collectionPointsApi, treatmentCentersApi, wasteTypesApi } from '@/services/api'

export default {
  name: 'CollectionFormView',
  components: { PageHeader, EntityForm },
  data() {
    return {
      section: sections.find((s) => s.name === 'collections'),
      statuses: collectionStatuses,
      points: [],
      centers: [],
      wasteTypes: [],
      form: null,
      loading: true,
      error: null,
      driverWarning: null,
      // Today as 'YYYY-MM-DD', the format of <input type="date"> (same as the server check)
      today: new Date().toISOString().slice(0, 10)
    }
  },
  computed: {
    isNew() {
      return !this.$route.params.id
    },
    backTo() {
      return this.isNew ? '/collections' : `/collections/${this.$route.params.id}`
    },
    // Rule 4a: only the active centers, plus the center already chosen when editing
    activeCenters() {
      return this.centers.filter((c) => c.is_active || c.center_id === this.form.center_id)
    },
    // The collection point chosen in the form (undefined while none is chosen)
    selectedPoint() {
      return this.points.find((p) => p.point_id === this.form.point_id)
    },
    pointWithoutCenter() {
      return this.selectedPoint != null && !this.selectedPoint.center_id
    }
  },
  methods: {
    async getData() {
      this.loading = true
      this.error = null
      try {
        // The three lists are loaded at the same time
        const [points, centers, wasteTypes] = await Promise.all([
          collectionPointsApi.getAll(),
          treatmentCentersApi.getAll(),
          wasteTypesApi.getAll()
        ])
        this.points = points
        this.centers = centers
        this.wasteTypes = wasteTypes

        if (this.isNew) {
          this.form = {
            collection_date: '',
            status: 'planned',
            point_id: null,
            center_id: null,
            vehicle_plate: '',
            driver_name: '',
            wastes: []
          }
          return
        }
        const c = await collectionsApi.getById(this.$route.params.id)
        // Only the editable fields (not point_name, center_name...)
        this.form = {
          collection_date: c.collection_date,
          status: c.status,
          point_id: c.point_id,
          center_id: c.center_id,
          vehicle_plate: c.vehicle_plate || '',
          driver_name: c.driver_name || '',
          wastes: c.wastes.map((w) => ({
            waste_type_id: w.waste_type_id,
            quantity_kg: w.quantity_kg,
            is_sorted: w.is_sorted
          }))
        }
      } catch (err) {
        // 404: the "no collection" message is shown instead of an error
        if (err.status !== 404) {
          this.error = err.message
        }
        this.form = null
      } finally {
        this.loading = false
      }
    },
    addLine() {
      this.form.wastes.push({ waste_type_id: null, quantity_kg: 0, is_sorted: true })
    },
    removeLine(index) {
      this.form.wastes.splice(index, 1)
    },
    // Rule 4a: when a point is chosen and no center yet, take the point's own center
    pointChanged() {
      const point = this.selectedPoint
      if (point && point.center_id && !this.form.center_id) {
        this.form.center_id = point.center_id
      }
    },
    // force = true: the manager confirmed a driver who already has a round that day
    async submitForm(force = false) {
      this.error = null
      this.driverWarning = null
      try {
        const saved = this.isNew
          ? await collectionsApi.create({ ...this.form, force })
          : await collectionsApi.update(this.$route.params.id, this.form)
        this.$router.push(`/collections/${saved.collection_id}`)
      } catch (err) {
        if (err.status === 409) {
          // Rule 5b: a warning with two choices instead of an error
          this.driverWarning = err.message
        } else {
          // e.g. 400 "Each waste quantity must be more than 0 kg"
          this.error = err.message
        }
      }
    },
    saveAnyway() {
      this.submitForm(true)
    },
    chooseAnotherDriver() {
      this.driverWarning = null
      this.$refs.driverInput.focus()
    }
  },
  created() {
    this.getData()
  }
}
</script>
