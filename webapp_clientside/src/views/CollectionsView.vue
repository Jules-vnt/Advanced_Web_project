<template>
  <div>
    <PageHeader
      :title="section.label"
      :description="section.description"
      :image="section.image"
      :image-alt="section.imageAlt"
    />

    <div class="container pb-5">
      <!-- Waiting for the server -->
      <div v-if="loading" class="text-center text-muted py-5">
        <div class="spinner-border" role="status" aria-hidden="true"></div>
        <p class="mt-2 mb-0">Loading the collections...</p>
      </div>

      <!-- The server or the database did not answer -->
      <div v-else-if="error" class="alert alert-danger" role="alert">
        <i class="bi bi-exclamation-triangle" aria-hidden="true"></i>
        Could not load the collections: {{ error }}
        <button type="button" class="btn btn-sm btn-outline-danger ms-2" @click="getAllData">
          Try again
        </button>
      </div>

      <template v-else>
        <ul class="stats">
          <li>
            <span class="stat-value">{{ formatKg(totalKg) }}</span>
            <span class="text-muted">collected in total</span>
          </li>
          <li>
            <span class="stat-value">{{ sortedPercent }} %</span>
            <span class="text-muted">of the weight was sorted</span>
          </li>
          <li>
            <span class="stat-value">{{ countByStatus('completed') }} / {{ collections.length }}</span>
            <span class="text-muted">rounds completed</span>
          </li>
        </ul>

        <div class="list-toolbar">
          <p class="text-muted mb-0">
            {{ filteredCollections.length }} of {{ collections.length }} collection rounds
          </p>

          <div class="toolbar-right">
            <label class="toolbar-filter">
              <span class="text-muted">Status</span>
              <select v-model="statusFilter" class="form-select form-select-sm">
                <option value="">All statuses</option>
                <option v-for="(label, status) in statuses" :key="status" :value="status">
                  {{ label }}
                </option>
              </select>
            </label>

            <router-link v-if="canEdit" to="/collections/new" class="btn-brand">
              <i class="bi bi-plus-lg" aria-hidden="true"></i> New collection
            </router-link>
          </div>
        </div>

        <div class="table-card">
          <table class="table align-middle mb-0">
            <thead>
              <tr>
                <th scope="col">#</th>
                <th scope="col">Date</th>
                <th scope="col">Collection point</th>
                <th scope="col">Treatment center</th>
                <th scope="col">Driver / vehicle</th>
                <th scope="col">Status</th>
                <th scope="col">Waste collected</th>
                <th scope="col" class="text-end">Total</th>
                <th scope="col">Actions</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="c in filteredCollections" :key="c.collection_id">
                <td class="text-muted">{{ c.collection_id }}</td>
                <td class="text-nowrap">{{ formatDate(c.collection_date) }}</td>
                <td class="fw-semibold">{{ c.point_name }}</td>
                <td>{{ c.center_name }}</td>
                <td>
                  {{ c.driver_name }}<br />
                  <span class="text-muted small">{{ c.vehicle_plate }}</span>
                </td>
                <td>
                  <span :class="['status-pill', c.status]">{{ statuses[c.status] }}</span>
                </td>
                <td>
                  <!-- One chip per collection_waste row, coloured with the waste type's color_code -->
                  <ul v-if="c.wastes.length" class="chips">
                    <li
                      v-for="line in c.wastes"
                      :key="line.waste_type_id"
                      class="chip"
                      :style="{ '--chip': line.color_code || '#999999' }"
                      :title="line.is_sorted ? 'Sorted' : 'Not sorted'"
                    >
                      {{ line.label }}
                      <strong>{{ formatKg(line.quantity_kg) }}</strong>
                    </li>
                  </ul>
                  <span v-else class="text-muted small">Nothing recorded yet</span>
                </td>
                <td class="text-end fw-semibold text-nowrap">{{ formatKg(c.total_kg) }}</td>
                <td>
                  <ItemActions
                    base="/collections"
                    :id="c.collection_id"
                    :name="'collection ' + c.collection_id"
                    @deleted="getAllData"
                  />
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </template>
    </div>
  </div>
</template>

<script>
import sections from '@/sections'
import PageHeader from '@/components/PageHeader.vue'
import ItemActions from '@/components/ItemActions.vue'
import { isManager } from '@/services/auth'
import collectionStatuses from '@/enums/collectionStatuses'
// Data comes from MySQL through the server (GET /api/collections).
// point_name, center_name (JOIN), total_kg, sorted_kg (SUM) and the wastes list
// of each collection are built by the SQL queries of collectionRepository.
import { collectionsApi } from '@/services/api'

export default {
  name: 'CollectionsView',
  components: { PageHeader, ItemActions },
  data() {
    return {
      section: sections.find((s) => s.name === 'collections'),
      collections: [],
      statusFilter: '',
      statuses: collectionStatuses,
      loading: true,
      error: null
    }
  },
  computed: {
    // "New" button: managers only
    canEdit() {
      return isManager()
    },
    filteredCollections() {
      if (!this.statusFilter) return this.collections
      return this.collections.filter((c) => c.status === this.statusFilter)
    },
    // Total weight of every collection
    totalKg() {
      return this.collections.reduce((sum, c) => sum + c.total_kg, 0)
    },
    sortedPercent() {
      if (!this.totalKg) return 0
      const sortedKg = this.collections.reduce((sum, c) => sum + c.sorted_kg, 0)
      return Math.round((sortedKg / this.totalKg) * 100)
    }
  },
  methods: {
    async getAllData() {
      this.loading = true
      this.error = null
      try {
        this.collections = await collectionsApi.getAll()
      } catch (err) {
        this.error = err.message
      } finally {
        this.loading = false
      }
    },
    countByStatus(status) {
      return this.collections.filter((c) => c.status === status).length
    },
    formatKg(kg) {
      return kg.toLocaleString('en-GB', { maximumFractionDigits: 1 }) + ' kg'
    },
    formatDate(iso) {
      return new Date(iso).toLocaleDateString('en-GB', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
        timeZone: 'UTC'
      })
    }
  },
  created() {
    this.getAllData()
  }
}
</script>

<style scoped>
.stats {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 1rem;
  margin: 0 0 1.5rem;
  padding: 0;
  list-style: none;
}

.stats li {
  display: flex;
  flex-direction: column;
  padding: 1rem 1.25rem;
  border-left: 5px solid var(--moss);
  border-radius: var(--radius);
  background: var(--surface);
  box-shadow: var(--shadow);
}

.stat-value {
  font-family: 'Bricolage Grotesque', 'Instrument Sans', sans-serif;
  font-size: 1.6rem;
  font-weight: 700;
}

.toolbar-right {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 1rem;
}

.toolbar-filter {
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.toolbar-filter select {
  width: auto;
}

.table-card {
  overflow-x: auto;
  border-radius: var(--radius);
  background: var(--surface);
  box-shadow: var(--shadow);
}

.table th {
  font-size: 0.75rem;
  font-weight: 700;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  color: var(--muted);
  white-space: nowrap;
}

.table td,
.table th {
  padding: 0.8rem 1rem;
}

.status-pill {
  padding: 0.15rem 0.65rem;
  border-radius: 999px;
  font-size: 0.85rem;
  font-weight: 600;
  white-space: nowrap;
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

.chips {
  display: flex;
  flex-wrap: wrap;
  gap: 0.35rem;
  margin: 0;
  padding: 0;
  list-style: none;
}

.chip {
  padding: 0.1rem 0.6rem;
  border-left: 4px solid var(--chip);
  border-radius: 6px;
  background: var(--paper);
  font-size: 0.85rem;
  white-space: nowrap;
}
</style>
