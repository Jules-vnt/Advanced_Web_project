<template>
  <div>
    <PageHeader
      :title="collection ? 'Collection #' + collection.collection_id : loading ? 'Collection' : 'Collection not found'"
      description="Datasheet of a collection round."
      :image="section.image"
      :image-alt="section.imageAlt"
    />

    <div class="container pb-5">
      <router-link to="/collections" class="back-link">
        <i class="bi bi-arrow-left" aria-hidden="true"></i> All collections
      </router-link>

      <div v-if="loading" class="text-center text-muted py-5">
        <div class="spinner-border" role="status" aria-hidden="true"></div>
        <p class="mt-2 mb-0">Loading the collection...</p>
      </div>

      <div v-else-if="error" class="alert alert-danger" role="alert">
        <i class="bi bi-exclamation-triangle" aria-hidden="true"></i>
        Could not load the collection: {{ error }}
      </div>

      <div v-else-if="collection" class="sheet">
        <dl class="sheet-facts">
          <dt>Date</dt>
          <dd>{{ formatDate(collection.collection_date) }}</dd>
          <dt>Status</dt>
          <dd>
            <span :class="['status-pill', collection.status]">{{ statuses[collection.status] }}</span>
          </dd>
          <dt>Collection point</dt>
          <dd>
            <router-link :to="'/collection-points/' + collection.point_id">
              {{ collection.point_name }}
            </router-link>
          </dd>
          <dt>Treatment center</dt>
          <dd>
            <router-link :to="'/treatment-centers/' + collection.center_id">
              {{ collection.center_name }}
            </router-link>
          </dd>
          <dt>Driver</dt>
          <dd>{{ collection.driver_name }}</dd>
          <dt>Vehicle</dt>
          <dd>{{ collection.vehicle_plate }}</dd>
          <!-- Filled when the driver cancelled the round with "Report a problem" (My round page) -->
          <template v-if="collection.problem_note">
            <dt>Problem reported</dt>
            <dd class="text-danger">{{ collection.problem_note }}</dd>
          </template>
        </dl>

        <ItemActions
          base="/collections"
          :id="collection.collection_id"
          :name="'collection ' + collection.collection_id"
          hide-show
        />

        <section class="sheet-section">
          <h2>Waste collected</h2>
          <table v-if="collection.wastes.length" class="table align-middle mb-0">
            <thead>
              <tr>
                <th scope="col">Waste type</th>
                <th scope="col">Sorted</th>
                <th scope="col" class="text-end">Quantity</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="line in collection.wastes" :key="line.waste_type_id">
                <td>
                  <span class="dot" :style="{ background: line.color_code || '#999999' }"></span>
                  <router-link :to="'/waste-types/' + line.waste_type_id">
                    {{ line.label }}
                  </router-link>
                </td>
                <td>{{ line.is_sorted ? 'Yes' : 'No' }}</td>
                <td class="text-end">{{ formatKg(line.quantity_kg) }}</td>
              </tr>
            </tbody>
            <tfoot>
              <tr>
                <th scope="row" colspan="2">Total</th>
                <td class="text-end fw-semibold">{{ formatKg(totalKg) }}</td>
              </tr>
            </tfoot>
          </table>
          <p v-else class="text-muted mb-0">Nothing recorded yet.</p>
        </section>
      </div>

      <p v-else class="text-muted">There is no collection with the ID {{ $route.params.id }}.</p>
    </div>
  </div>
</template>

<script>
import sections from '@/sections'
import PageHeader from '@/components/PageHeader.vue'
import ItemActions from '@/components/ItemActions.vue'
import collectionStatuses from '@/enums/collectionStatuses'
// Data comes from MySQL through the server (GET /api/collections/:id).
// The answer already contains point_name, center_name and the wastes list
// (collection_waste JOIN waste_type).
import { collectionsApi } from '@/services/api'

export default {
  name: 'CollectionView',
  components: { PageHeader, ItemActions },
  data() {
    return {
      section: sections.find((s) => s.name === 'collections'),
      collection: null,
      statuses: collectionStatuses,
      loading: true,
      error: null
    }
  },
  computed: {
    totalKg() {
      return this.collection.wastes.reduce((sum, l) => sum + l.quantity_kg, 0)
    }
  },
  methods: {
    async getData() {
      this.loading = true
      this.error = null
      try {
        this.collection = await collectionsApi.getById(this.$route.params.id)
      } catch (err) {
        // 404: the "no collection" message is shown instead of an error
        if (err.status !== 404) {
          this.error = err.message
        }
        this.collection = null
      } finally {
        this.loading = false
      }
    },
    formatKg(kg) {
      return kg.toLocaleString('en-GB', { maximumFractionDigits: 1 }) + ' kg'
    },
    formatDate(iso) {
      return new Date(iso).toLocaleDateString('en-GB', {
        weekday: 'long',
        day: 'numeric',
        month: 'long',
        year: 'numeric',
        timeZone: 'UTC'
      })
    }
  },
  created() {
    this.getData()
  }
}
</script>

<style scoped>
.sheet {
  border-left: 6px solid var(--moss);
}

.status-pill {
  padding: 0.15rem 0.65rem;
  border-radius: 999px;
  font-size: 0.85rem;
  background: #e7e3d6;
}

.status-pill.completed {
  background: var(--accent);
}

.status-pill.in_progress {
  background: #cfe3d6;
}

.status-pill.planned {
  background: #f0dcb4;
}

.dot {
  display: inline-block;
  width: 0.7rem;
  height: 0.7rem;
  margin-right: 0.4rem;
  border-radius: 50%;
}
</style>
