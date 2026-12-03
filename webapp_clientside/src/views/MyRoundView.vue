<template>
  <div>
    <PageHeader
      title="My round"
      :description="auth.user ? `Collection rounds assigned to ${auth.user.full_name}.` : ''"
      :image="section.image"
      :image-alt="section.imageAlt"
    />

    <div class="container pb-5">
      <div v-if="loading" class="text-center text-muted py-5">
        <div class="spinner-border" role="status" aria-hidden="true"></div>
        <p class="mt-2 mb-0">Loading your rounds...</p>
      </div>

      <div v-else-if="loadError" class="alert alert-danger" role="alert">
        <i class="bi bi-exclamation-triangle" aria-hidden="true"></i>
        Could not load your rounds: {{ loadError }}
        <button type="button" class="btn btn-sm btn-outline-danger ms-2" @click="getData">Try again</button>
      </div>

      <template v-else>
        <h2 class="round-title">To do</h2>
        <p v-if="!toDo.length" class="text-muted">No round left to do.</p>

        <ol class="rounds">
          <li v-for="c in toDo" :key="c.collection_id" class="round">
            <div class="round-head">
              <span class="round-date">{{ formatDate(c.collection_date) }}</span>
              <span :class="['status-pill', c.status]">{{ statuses[c.status] }}</span>
            </div>
            <h3 class="round-point">{{ c.point_name }}</h3>
            <p class="text-muted mb-2">
              {{ c.point_city }} → {{ c.center_name }} · vehicle {{ c.vehicle_plate || '—' }}
            </p>

            <p v-if="errors[c.collection_id]" class="text-danger small" role="alert">
              {{ errors[c.collection_id] }}
            </p>

            <!-- planned -> in_progress -->
            <button
              v-if="c.status === 'planned' && reporting !== c.collection_id"
              type="button"
              class="btn-brand border-0"
              :disabled="busy === c.collection_id"
              @click="changeStatus(c, 'in_progress')"
            >
              <i class="bi bi-truck" aria-hidden="true"></i> Start the round
            </button>

            <!-- in_progress -> completed, with the weighed waste -->
            <template v-else-if="c.status === 'in_progress' && reporting !== c.collection_id">
              <button
                v-if="completing !== c.collection_id"
                type="button"
                class="btn-brand border-0"
                @click="openWeights(c)"
              >
                <i class="bi bi-check2-circle" aria-hidden="true"></i> Complete the round
              </button>

              <form v-else class="weights" @submit.prevent="complete(c)">
                <p class="form-label mb-2">Weighed waste</p>
                <div v-for="(line, i) in lines" :key="i" class="row g-2 align-items-center mb-2">
                  <div class="col-md-5">
                    <select v-model="line.waste_type_id" class="form-select" required :aria-label="'Waste type of line ' + (i + 1)">
                      <option :value="null" disabled>Waste type…</option>
                      <option v-for="w in wasteTypes" :key="w.waste_type_id" :value="w.waste_type_id">{{ w.label }}</option>
                    </select>
                  </div>
                  <div class="col-md-3">
                    <div class="input-group">
                      <input v-model.number="line.quantity_kg" type="number" min="0.1" step="0.1" class="form-control" required :aria-label="'Quantity of line ' + (i + 1)" />
                      <span class="input-group-text">kg</span>
                    </div>
                  </div>
                  <div class="col-md-2">
                    <div class="form-check">
                      <input :id="`sorted-${c.collection_id}-${i}`" v-model="line.is_sorted" type="checkbox" class="form-check-input" />
                      <label :for="`sorted-${c.collection_id}-${i}`" class="form-check-label">Sorted</label>
                    </div>
                  </div>
                  <div class="col-md-2 text-md-end">
                    <button type="button" class="btn btn-sm btn-outline-danger" @click="lines.splice(i, 1)">
                      <i class="bi bi-x-lg" aria-hidden="true"></i> Remove
                    </button>
                  </div>
                </div>
                <button type="button" class="btn btn-sm btn-outline-secondary" @click="addLine">
                  <i class="bi bi-plus-lg" aria-hidden="true"></i> Add a waste line
                </button>
                <div class="weights-buttons">
                  <button type="submit" class="btn-brand border-0" :disabled="busy === c.collection_id">
                    <i class="bi bi-check-lg" aria-hidden="true"></i> Confirm: round completed
                  </button>
                  <button type="button" class="btn btn-link" @click="completing = null">Cancel</button>
                </div>
              </form>
            </template>

            <!-- Report a problem (UC-B extension): the round is cancelled with the driver's note -->
            <button
              v-if="reporting !== c.collection_id && completing !== c.collection_id"
              type="button"
              class="btn btn-outline-danger ms-2"
              @click="openReport(c)"
            >
              <i class="bi bi-exclamation-octagon" aria-hidden="true"></i> Report a problem
            </button>
            <form v-else-if="reporting === c.collection_id" class="weights" @submit.prevent="report(c)">
              <label :for="`note-${c.collection_id}`" class="form-label">What stops the round?</label>
              <textarea
                :id="`note-${c.collection_id}`"
                v-model="note"
                class="form-control"
                rows="2"
                maxlength="255"
                required
                placeholder="e.g. road works, access blocked by parked cars..."
              ></textarea>
              <div class="weights-buttons">
                <button type="submit" class="btn btn-danger" :disabled="busy === c.collection_id">
                  <i class="bi bi-x-octagon" aria-hidden="true"></i> Cancel the round
                </button>
                <button type="button" class="btn btn-link" @click="reporting = null">Back</button>
              </div>
            </form>
          </li>
        </ol>

        <h2 class="round-title mt-5">Done</h2>
        <p v-if="!done.length" class="text-muted">Nothing yet.</p>
        <div v-else class="table-card">
          <table class="table align-middle mb-0">
            <thead>
              <tr>
                <th scope="col">Date</th>
                <th scope="col">Collection point</th>
                <th scope="col">Status</th>
                <th scope="col" class="text-end">Weight</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="c in done" :key="c.collection_id">
                <td class="text-nowrap">{{ formatDate(c.collection_date) }}</td>
                <td>
                  {{ c.point_name }} <span class="text-muted small">· {{ c.point_city }}</span>
                  <div v-if="c.problem_note" class="small text-danger">Problem: {{ c.problem_note }}</div>
                </td>
                <td><span :class="['status-pill', c.status]">{{ statuses[c.status] }}</span></td>
                <td class="text-end">{{ c.total_kg.toLocaleString('en-GB') }} kg</td>
              </tr>
            </tbody>
          </table>
        </div>
      </template>
    </div>
  </div>
</template>

<script>
// Use case UC-B "Carry out a collection round" (driver):
// GET /api/collections/mine, then PATCH /api/collections/:id/status
// (start, complete with the weighed waste, or cancel by reporting a problem)
import sections from '@/sections'
import PageHeader from '@/components/PageHeader.vue'
import collectionStatuses from '@/enums/collectionStatuses'
import { collectionsApi, wasteTypesApi } from '@/services/api'
import { auth } from '@/services/auth'

export default {
  name: 'MyRoundView',
  components: { PageHeader },
  data() {
    return {
      auth,
      section: sections.find((s) => s.name === 'collections'),
      statuses: collectionStatuses,
      rounds: [],
      wasteTypes: [],
      loading: true,
      loadError: null,
      errors: {}, // error message per collection_id
      busy: null, // collection_id waiting for the server
      completing: null, // collection_id whose weight form is open
      lines: [],
      reporting: null, // collection_id whose "Report a problem" form is open
      note: ''
    }
  },
  computed: {
    // Oldest first: the next round to do is at the top
    toDo() {
      return this.rounds.filter((c) => c.status === 'planned' || c.status === 'in_progress')
    },
    // Most recent first
    done() {
      return this.rounds.filter((c) => c.status === 'completed' || c.status === 'cancelled').reverse()
    }
  },
  methods: {
    async getData() {
      this.loading = true
      this.loadError = null
      try {
        const [rounds, wasteTypes] = await Promise.all([collectionsApi.mine(), wasteTypesApi.getAll()])
        this.rounds = rounds
        this.wasteTypes = wasteTypes
      } catch (err) {
        this.loadError = err.message
      } finally {
        this.loading = false
      }
    },
    // Replaces the round in the list with the server's answer
    replaceRound(updated) {
      this.rounds = this.rounds.map((c) => (c.collection_id === updated.collection_id ? updated : c))
    },
    async changeStatus(c, status, wastes, problemNote) {
      this.busy = c.collection_id
      this.errors = { ...this.errors, [c.collection_id]: null }
      try {
        const updated = await collectionsApi.setStatus(c.collection_id, status, wastes, problemNote)
        // findById does not send the city / total: keep the ones we have, recompute the total
        updated.point_city = c.point_city
        updated.total_kg = updated.wastes.reduce((sum, w) => sum + Number(w.quantity_kg), 0)
        this.replaceRound(updated)
        return true
      } catch (err) {
        // e.g. 403 "This round is not assigned to you"
        this.errors = { ...this.errors, [c.collection_id]: err.message }
        return false
      } finally {
        this.busy = null
      }
    },
    openWeights(c) {
      this.reporting = null
      this.completing = c.collection_id
      // Start from what was already recorded, or from one empty line
      this.lines = c.wastes.length
        ? c.wastes.map((l) => ({ waste_type_id: l.waste_type_id, quantity_kg: l.quantity_kg, is_sorted: !!l.is_sorted }))
        : [{ waste_type_id: null, quantity_kg: null, is_sorted: true }]
    },
    addLine() {
      this.lines.push({ waste_type_id: null, quantity_kg: null, is_sorted: true })
    },
    async complete(c) {
      // UC-B 5a: an empty bin is possible, but the driver must confirm it
      if (!this.lines.length && !window.confirm('No waste recorded: complete the round anyway?')) {
        return
      }
      if (await this.changeStatus(c, 'completed', this.lines)) {
        this.completing = null
      }
    },
    openReport(c) {
      this.completing = null
      this.reporting = c.collection_id
      this.note = ''
    },
    async report(c) {
      if (await this.changeStatus(c, 'cancelled', undefined, this.note)) {
        this.reporting = null
      }
    },
    formatDate(iso) {
      return new Date(iso).toLocaleDateString('en-GB', {
        weekday: 'short',
        day: 'numeric',
        month: 'short',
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
.round-title {
  margin-bottom: 1rem;
  font-size: 1.3rem;
}

.rounds {
  display: grid;
  gap: 1rem;
  margin: 0;
  padding: 0;
  list-style: none;
}

.round {
  padding: 1.1rem 1.25rem;
  border-radius: var(--radius);
  background: var(--surface);
  box-shadow: var(--shadow);
}

.round-head {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.round-date {
  font-weight: 600;
  color: var(--muted);
}

.round-point {
  margin: 0.4rem 0 0.2rem;
  font-size: 1.15rem;
}

.weights {
  margin-top: 0.75rem;
  padding-top: 0.75rem;
  border-top: 1px solid var(--line);
}

.weights-buttons {
  display: flex;
  gap: 0.5rem;
  margin-top: 1rem;
}

.table-card {
  overflow: hidden;
  border-radius: var(--radius);
  background: var(--surface);
  box-shadow: var(--shadow);
}

.status-pill {
  padding: 0.15rem 0.65rem;
  border-radius: 999px;
  font-size: 0.85rem;
  font-weight: 600;
  white-space: nowrap;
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

.status-pill.cancelled {
  background: #e7e3d6;
  color: var(--muted);
}
</style>
