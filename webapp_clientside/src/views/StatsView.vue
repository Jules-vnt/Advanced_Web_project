<template>
  <div>
    <PageHeader
      title="Statistics"
      description="Tons collected, load of the centers and recycling rate (completed collections only)."
      :image="headerImage"
      image-alt="Close-up of a blue recycling bin with the recycling symbol"
    />

    <div class="container pb-5">
      <!-- Waiting for the server -->
      <div v-if="loading" class="text-center text-muted py-5">
        <div class="spinner-border" role="status" aria-hidden="true"></div>
        <p class="mt-2 mb-0">Loading the statistics...</p>
      </div>

      <!-- The server or the database did not answer -->
      <div v-else-if="error" class="alert alert-danger" role="alert">
        <i class="bi bi-exclamation-triangle" aria-hidden="true"></i>
        Could not load the statistics: {{ error }}
        <button type="button" class="btn btn-sm btn-outline-danger ms-2" @click="getAllData">
          Try again
        </button>
      </div>

      <template v-else>
        <!-- Key figures, computed from the rows of the views -->
        <div class="row g-3 mb-4">
          <div class="col-6 col-lg-3">
            <div class="kpi">
              <span class="kpi-label">Tons collected</span>
              <strong class="kpi-value">{{ formatNumber(totalTons, 2) }} t</strong>
            </div>
          </div>
          <div class="col-6 col-lg-3">
            <div class="kpi">
              <span class="kpi-label">Recycling rate</span>
              <strong class="kpi-value">{{ globalRecyclingRate === null ? '-' : globalRecyclingRate + ' %' }}</strong>
            </div>
          </div>
          <div class="col-6 col-lg-3">
            <div class="kpi">
              <span class="kpi-label">Completed collections</span>
              <strong class="kpi-value">{{ completedCollections }}</strong>
            </div>
          </div>
          <div class="col-6 col-lg-3">
            <div class="kpi">
              <span class="kpi-label">Estimated revenue</span>
              <strong class="kpi-value">{{ formatNumber(totalRevenue, 0) }} €</strong>
            </div>
          </div>
        </div>

        <!-- v_center_load -->
        <section class="stats-block">
          <h2>Load of the treatment centers</h2>
          <p class="text-muted small">Tons received compared with the capacity of each center.</p>
          <div class="table-responsive">
            <table class="table align-middle mb-0">
              <thead>
                <tr>
                  <th>Center</th>
                  <th>City</th>
                  <th class="text-end">Collections</th>
                  <th class="text-end">Received</th>
                  <th class="text-end">Capacity</th>
                  <th class="usage-col">Usage</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="c in centerLoad" :key="c.center_id">
                  <td>
                    <router-link :to="'/treatment-centers/' + c.center_id">{{ c.name }}</router-link>
                  </td>
                  <td>{{ c.city }}</td>
                  <td class="text-end">{{ c.collection_count }}</td>
                  <td class="text-end">{{ formatNumber(c.received_tons, 3) }} t</td>
                  <td class="text-end">{{ formatNumber(c.capacity_tons, 0) }} t</td>
                  <td>
                    <div class="d-flex align-items-center gap-2">
                      <!-- Bootstrap progress bar, at least 1% wide so it stays visible -->
                      <div class="progress flex-grow-1" role="progressbar"
                           :aria-valuenow="c.usage_percent || 0" aria-valuemin="0" aria-valuemax="100">
                        <div class="progress-bar bar-moss"
                             :style="{ width: Math.min(100, Math.max(1, c.usage_percent || 0)) + '%' }"></div>
                      </div>
                      <span class="small text-nowrap">{{ formatPercent(c.usage_percent) }}</span>
                    </div>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>

        <!-- v_recycling_rate -->
        <section class="stats-block">
          <h2>Recycling rate per center</h2>
          <p class="text-muted small">Share of the kg that is recyclable <strong>and</strong> was sorted.</p>
          <div class="table-responsive">
            <table class="table align-middle mb-0">
              <thead>
                <tr>
                  <th>Center</th>
                  <th>City</th>
                  <th class="text-end">Total</th>
                  <th class="text-end">Recycled</th>
                  <th class="usage-col">Rate</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="c in recyclingRate" :key="c.center_id">
                  <td>
                    <router-link :to="'/treatment-centers/' + c.center_id">{{ c.name }}</router-link>
                  </td>
                  <td>{{ c.city }}</td>
                  <td class="text-end">{{ formatNumber(c.total_kg, 0) }} kg</td>
                  <td class="text-end">{{ formatNumber(c.recycled_kg, 0) }} kg</td>
                  <td>
                    <div v-if="c.recycling_rate !== null" class="d-flex align-items-center gap-2">
                      <div class="progress flex-grow-1" role="progressbar"
                           :aria-valuenow="c.recycling_rate" aria-valuemin="0" aria-valuemax="100">
                        <div class="progress-bar bar-accent" :style="{ width: c.recycling_rate + '%' }"></div>
                      </div>
                      <span class="small text-nowrap">{{ formatPercent(c.recycling_rate) }}</span>
                    </div>
                    <span v-else class="text-muted small">No waste received</span>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>

        <!-- v_waste_by_type -->
        <section class="stats-block">
          <h2>Waste by type</h2>
          <p class="text-muted small">Estimated revenue = tons × price per ton of the waste type.</p>
          <div class="table-responsive">
            <table class="table align-middle mb-0">
              <thead>
                <tr>
                  <th>Waste type</th>
                  <th>Category</th>
                  <th>Recyclable</th>
                  <th class="text-end">Collections</th>
                  <th class="text-end">Quantity</th>
                  <th class="text-end">Price / t</th>
                  <th class="text-end">Revenue</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="w in wasteByType" :key="w.waste_type_id">
                  <td>
                    <span class="swatch" :style="{ background: w.color_code || '#ccc' }"></span>
                    <router-link :to="'/waste-types/' + w.waste_type_id">{{ w.label }}</router-link>
                  </td>
                  <td class="text-capitalize">{{ w.category }}</td>
                  <td>{{ w.is_recyclable ? 'Yes' : 'No' }}</td>
                  <td class="text-end">{{ w.collection_count }}</td>
                  <td class="text-end">{{ formatNumber(w.total_kg, 0) }} kg</td>
                  <td class="text-end">{{ formatNumber(w.price_per_ton, 2) }} €</td>
                  <td class="text-end">{{ formatNumber(w.estimated_revenue, 2) }} €</td>
                </tr>
                <tr v-if="!wasteByType.length">
                  <td colspan="7" class="text-muted">No completed collection yet.</td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>

        <!-- v_monthly_collections -->
        <section class="stats-block">
          <h2>Collections per month</h2>
          <div class="table-responsive">
            <table class="table align-middle mb-0">
              <thead>
                <tr>
                  <th>Month</th>
                  <th class="text-end">Collections</th>
                  <th class="text-end">Completed</th>
                  <th class="text-end">Quantity</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="m in monthly" :key="m.month">
                  <td>{{ formatMonth(m.month) }}</td>
                  <td class="text-end">{{ m.collection_count }}</td>
                  <td class="text-end">{{ m.completed_count }}</td>
                  <td class="text-end">{{ formatNumber(m.total_kg, 0) }} kg</td>
                </tr>
                <tr v-if="!monthly.length">
                  <td colspan="4" class="text-muted">No collection yet.</td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>
      </template>
    </div>
  </div>
</template>

<script>
import PageHeader from '@/components/PageHeader.vue'
import headerImage from '@/assets/img/collections.jpg'
// Each call reads one SQL VIEW: GET /api/stats/waste-by-type, /center-load, /recycling-rate, /monthly
import { statsApi } from '@/services/api'

export default {
  name: 'StatsView',
  components: { PageHeader },
  data() {
    return {
      headerImage,
      wasteByType: [],
      centerLoad: [],
      recyclingRate: [],
      monthly: [],
      loading: true,
      error: null
    }
  },
  computed: {
    totalTons() {
      return this.centerLoad.reduce((sum, c) => sum + c.received_tons, 0)
    },
    // Global rate = all recycled kg / all kg (not the average of the center rates)
    globalRecyclingRate() {
      const total = this.recyclingRate.reduce((sum, c) => sum + c.total_kg, 0)
      const recycled = this.recyclingRate.reduce((sum, c) => sum + c.recycled_kg, 0)
      return total > 0 ? Math.round((recycled / total) * 1000) / 10 : null
    },
    completedCollections() {
      return this.monthly.reduce((sum, m) => sum + m.completed_count, 0)
    },
    totalRevenue() {
      return this.wasteByType.reduce((sum, w) => sum + w.estimated_revenue, 0)
    }
  },
  methods: {
    async getAllData() {
      this.loading = true
      this.error = null
      try {
        // The four requests are sent at the same time
        const [wasteByType, centerLoad, recyclingRate, monthly] = await Promise.all([
          statsApi.wasteByType(),
          statsApi.centerLoad(),
          statsApi.recyclingRate(),
          statsApi.monthly()
        ])
        this.wasteByType = wasteByType
        this.centerLoad = centerLoad
        this.recyclingRate = recyclingRate
        this.monthly = monthly
      } catch (err) {
        this.error = err.message
      } finally {
        this.loading = false
      }
    },
    formatNumber(value, decimals) {
      return Number(value || 0).toLocaleString('en-GB', {
        minimumFractionDigits: 0,
        maximumFractionDigits: decimals
      })
    },
    formatPercent(value) {
      return value === null ? '-' : this.formatNumber(value, 2) + ' %'
    },
    // '2026-09' -> 'September 2026'
    formatMonth(month) {
      return new Date(month + '-01').toLocaleDateString('en-GB', {
        month: 'long',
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
.kpi {
  height: 100%;
  padding: 1rem 1.25rem;
  border-top: 5px solid var(--moss);
  border-radius: var(--radius);
  background: var(--surface);
  box-shadow: var(--shadow);
}

.kpi-label {
  display: block;
  font-size: 0.75rem;
  font-weight: 700;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  color: var(--moss);
}

.kpi-value {
  font-size: 1.6rem;
}

.stats-block {
  margin-bottom: 1.5rem;
  padding: 1.25rem;
  border-radius: var(--radius);
  background: var(--surface);
  box-shadow: var(--shadow);
}

.stats-block h2 {
  font-size: 1.15rem;
}

.usage-col {
  min-width: 200px;
}

.bar-moss {
  background: var(--moss);
}

.bar-accent {
  background: var(--accent);
}

.swatch {
  display: inline-block;
  width: 0.8rem;
  height: 0.8rem;
  margin-right: 0.4rem;
  border-radius: 50%;
  vertical-align: middle;
}
</style>
