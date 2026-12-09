/**
 * Generates a complete, valid, standalone Blogger XML theme (fedwatch-intelligence-theme.xml)
 * containing HTML5, CSS3 (<b:skin>), Blogger sections/widgets, and Vanilla JS (CDATA).
 */

export function generateBloggerBodyMarkup(): string {
  return `<div class='fw-shell' id='fw-app'>
  <header class='fw-topbar'>
    <div class='fw-topbar-left'>
      <button aria-label='Toggle navigation' class='fw-icon-btn fw-mobile-toggle' id='fw-mobile-nav-btn' type='button'>
        <span aria-hidden='true'>&#9776;</span>
      </button>
      <a class='fw-brand' href='#overview'>FedWatch Intelligence</a>
    </div>
    <nav aria-label='Primary' class='fw-topnav'>
      <button class='fw-topnav-link is-active' data-view='overview' type='button'>Overview</button>
      <button class='fw-topnav-link' data-view='calendar' type='button'>Calendar</button>
      <button class='fw-topnav-link' data-view='calculator' type='button'>Surprise &amp; Scenarios</button>
      <button class='fw-topnav-link' data-view='fed' type='button'>Fed Monitor</button>
      <button class='fw-topnav-link' data-view='tracker' type='button'>Accuracy</button>
    </nav>
    <div class='fw-topbar-actions'>
      <button class='fw-btn fw-btn-primary' id='fw-refresh-btn' type='button'>Refresh Sources</button>
    </div>
  </header>

  <div class='fw-workspace'>
    <aside aria-label='Terminal navigation' class='fw-sidebar' id='fw-sidebar'>
      <div class='fw-sidebar-meta'>
        <div class='fw-brand-sub'>Institutional Economic Intelligence</div>
        <div class='fw-clock' id='fw-live-clock'>Loading clock...</div>
      </div>
      <div class='fw-nav-group'>
        <button class='fw-nav-item is-active' data-view='overview' type='button'>Dashboard Overview</button>
        <button class='fw-nav-item' data-view='calendar' type='button'>Economic Calendar</button>
        <button class='fw-nav-item' data-view='calculator' type='button'>Surprise &amp; Scenarios</button>
        <button class='fw-nav-item' data-view='fed' type='button'>Federal Reserve Monitor</button>
        <button class='fw-nav-item' data-view='tracker' type='button'>Forecast Tracker</button>
        <button class='fw-nav-item' data-view='alerts' type='button'>Alerts &amp; Timezone</button>
        <button class='fw-nav-item' data-view='posts' type='button'>Research Briefs (Blog)</button>
      </div>
      <div class='fw-sidebar-footer'>
        <div class='fw-tz-box'>
          <label class='fw-label' for='fw-tz-select'>Display Timezone</label>
          <select class='fw-select' id='fw-tz-select'>
            <option value='local'>Browser Local Time</option>
            <option value='Asia/Kolkata'>Asia/Kolkata (IST)</option>
            <option value='America/New_York'>America/New_York (ET)</option>
            <option value='UTC'>UTC</option>
          </select>
        </div>
        <div class='fw-sidebar-note'>Analytical workspace. Zero fabricated market prices.</div>
      </div>
    </aside>

    <main class='fw-main' id='fw-main-content'>
      <div class='fw-banner-status' id='fw-global-status' role='status'></div>

      <!-- OVERVIEW VIEW -->
      <section class='fw-view is-active' data-section='overview' id='view-overview'>
        <div class='fw-section-head'>
          <div>
            <h1 class='fw-h1'>Institutional Macro Overview</h1>
            <p class='fw-muted'>Verified public feeds, scheduled FOMC milestones, and user-verified macro state.</p>
          </div>
          <div class='fw-head-actions'>
            <button class='fw-btn fw-btn-secondary' id='fw-open-verify-modal' type='button'>Verify / Update Macro State</button>
          </div>
        </div>

        <div class='fw-kpi-grid' id='fw-overview-cards'></div>

        <div class='fw-panel'>
          <div class='fw-panel-head'>
            <h2 class='fw-h2'>Data Source Provenance &amp; Browser Access Status</h2>
            <span class='fw-muted-sm' id='fw-last-sync-label'>Last Checked: Never</span>
          </div>
          <div class='fw-source-list' id='fw-source-status-list'></div>
        </div>

        <div class='fw-panel'>
          <div class='fw-panel-head'>
            <h2 class='fw-h2'>Next Scheduled High-Impact Releases</h2>
            <button class='fw-btn fw-btn-ghost' data-view='calendar' type='button'>Open Full Calendar</button>
          </div>
          <div class='fw-table-wrap'>
            <table class='fw-table'>
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Time</th>
                  <th>CCY</th>
                  <th>Impact</th>
                  <th>Event</th>
                  <th>Forecast</th>
                  <th>Actual</th>
                  <th>Countdown</th>
                </tr>
              </thead>
              <tbody id='fw-overview-upcoming-body'></tbody>
            </table>
          </div>
        </div>
      </section>

      <!-- CALENDAR VIEW -->
      <section class='fw-view' data-section='calendar' id='view-calendar'>
        <div class='fw-section-head'>
          <div>
            <h1 class='fw-h1'>Economic Calendar</h1>
            <p class='fw-muted'>Forex Factory-style macro schedule with local/IST conversion and LocalStorage CRUD.</p>
          </div>
          <div class='fw-head-actions'>
            <button class='fw-btn fw-btn-secondary' id='fw-open-import-modal' type='button'>Import JSON</button>
            <button class='fw-btn fw-btn-primary' id='fw-open-add-event' type='button'>Add Event</button>
          </div>
        </div>

        <div class='fw-toolbar'>
          <div class='fw-segmented' role='tablist'>
            <button class='fw-seg-btn is-active' data-range='today' type='button'>Today</button>
            <button class='fw-seg-btn' data-range='tomorrow' type='button'>Tomorrow</button>
            <button class='fw-seg-btn' data-range='week' type='button'>This Week</button>
            <button class='fw-seg-btn' data-range='next7days' type='button'>Next 7 Days</button>
            <button class='fw-seg-btn' data-range='all' type='button'>All</button>
          </div>
          <div class='fw-filter-row'>
            <input aria-label='Search calendar events' class='fw-input' id='fw-cal-search' placeholder='Search events, source, notes...' type='search'/>
            <select aria-label='Filter currency' class='fw-select' id='fw-cal-ccy'>
              <option value='ALL'>All Currencies</option>
              <option value='USD'>USD</option>
              <option value='EUR'>EUR</option>
              <option value='GBP'>GBP</option>
              <option value='JPY'>JPY</option>
              <option value='INR'>INR</option>
            </select>
            <select aria-label='Filter impact' class='fw-select' id='fw-cal-impact'>
              <option value='ALL'>All Impacts</option>
              <option value='High'>High</option>
              <option value='Medium'>Medium</option>
              <option value='Low'>Low</option>
            </select>
            <select aria-label='Filter category' class='fw-select' id='fw-cal-cat'>
              <option value='ALL'>All Categories</option>
              <option value='Central Bank'>Central Bank</option>
              <option value='Inflation'>Inflation</option>
              <option value='Labor'>Labor</option>
              <option value='Growth'>Growth</option>
              <option value='Consumption'>Consumption</option>
              <option value='Manufacturing'>Manufacturing</option>
              <option value='Other'>Other</option>
            </select>
            <select aria-label='Sort calendar' class='fw-select' id='fw-cal-sort'>
              <option value='timestamp_asc'>Sort: Date/Time (Earliest)</option>
              <option value='timestamp_desc'>Sort: Date/Time (Latest)</option>
              <option value='impact_desc'>Sort: Impact (High First)</option>
            </select>
          </div>
        </div>

        <div class='fw-panel'>
          <div class='fw-table-wrap'>
            <table class='fw-table'>
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Time</th>
                  <th>CCY</th>
                  <th>Impact</th>
                  <th>Event &amp; Notes</th>
                  <th>Forecast</th>
                  <th>Previous</th>
                  <th>Actual</th>
                  <th>Countdown</th>
                  <th>Source</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody id='fw-cal-tbody'></tbody>
            </table>
          </div>
          <div class='fw-empty' hidden='hidden' id='fw-cal-empty'>No events match the active filters. Add a manual event or switch to Next 7 Days / All.</div>
        </div>
      </section>

      <!-- CALCULATOR AND SCENARIOS VIEW -->
      <section class='fw-view' data-section='calculator' id='view-calculator'>
        <div class='fw-section-head'>
          <div>
            <h1 class='fw-h1'>Surprise Calculator &amp; Conditional Asset Scenarios</h1>
            <p class='fw-muted'>Analytical release spreads with user-defined directional sensitivity. Analytical interpretations only, not trading signals.</p>
          </div>
        </div>

        <div class='fw-two-col'>
          <div class='fw-panel'>
            <h2 class='fw-h2'>Economic Surprise Inputs</h2>
            <div class='fw-form-grid'>
              <div>
                <label class='fw-label' for='fw-calc-name'>Indicator Name</label>
                <input class='fw-input' id='fw-calc-name' type='text' value='U.S. Core CPI (m/m)'/>
              </div>
              <div>
                <label class='fw-label' for='fw-calc-dir'>Expected Market Direction Rule</label>
                <select class='fw-select' id='fw-calc-dir'>
                  <option value='higher_bullish'>Higher Reading = Bullish USD / Hawkish</option>
                  <option value='lower_bullish'>Lower Reading = Bullish USD (e.g. Claims)</option>
                  <option value='neutral'>Neutral / Context Dependent</option>
                </select>
              </div>
              <div>
                <label class='fw-label' for='fw-calc-actual'>Actual</label>
                <input class='fw-input' id='fw-calc-actual' placeholder='e.g. 0.4' step='any' type='number'/>
              </div>
              <div>
                <label class='fw-label' for='fw-calc-forecast'>Forecast</label>
                <input class='fw-input' id='fw-calc-forecast' placeholder='e.g. 0.3' step='any' type='number'/>
              </div>
              <div>
                <label class='fw-label' for='fw-calc-prev'>Previous</label>
                <input class='fw-input' id='fw-calc-prev' placeholder='e.g. 0.3' step='any' type='number'/>
              </div>
              <div>
                <label class='fw-label' for='fw-calc-unit'>Unit</label>
                <input class='fw-input' id='fw-calc-unit' type='text' value='%'/>
              </div>
            </div>
            <div class='fw-calc-actions'>
              <button class='fw-btn fw-btn-primary' id='fw-calc-run' type='button'>Compute Surprise</button>
              <button class='fw-btn fw-btn-ghost' id='fw-calc-clear' type='button'>Clear</button>
            </div>
          </div>

          <div class='fw-panel' id='fw-calc-output'>
            <h2 class='fw-h2'>Computed Spread &amp; Interpretation</h2>
            <div id='fw-calc-result-body'></div>
          </div>
        </div>

        <div class='fw-scenario-grid' id='fw-scenario-cards'></div>
      </section>

      <!-- FED MONITOR VIEW -->
      <section class='fw-view' data-section='fed' id='view-fed'>
        <div class='fw-section-head'>
          <div>
            <h1 class='fw-h1'>Federal Reserve &amp; FOMC Monitor</h1>
            <p class='fw-muted'>Official FOMC calendar, policy rate status, decision history, and rate path scenarios.</p>
          </div>
          <div class='fw-head-actions'>
            <button class='fw-btn fw-btn-secondary' id='fw-fed-verify-btn' type='button'>Enter Verified Fed Rate</button>
          </div>
        </div>

        <div class='fw-kpi-grid' id='fw-fed-summary-cards'></div>

        <div class='fw-three-col'>
          <div class='fw-panel'>
            <h2 class='fw-h2'>Rate Hike Scenario</h2>
            <p class='fw-body-sm'>Triggered if inflation re-accelerates above target alongside resilient labor prints. Front-end Treasury yields reprice higher, widening USD rate differentials and tightening liquidity conditions for risk assets and gold.</p>
          </div>
          <div class='fw-panel'>
            <h2 class='fw-h2'>Rate Hold Scenario</h2>
            <p class='fw-body-sm'>Base-case patience while assessing cumulative policy lags. Market sensitivity shifts from the policy rate itself to FOMC statement language, balance sheet QT pace, and SEP median dot projections.</p>
          </div>
          <div class='fw-panel'>
            <h2 class='fw-h2'>Rate Cut Scenario</h2>
            <p class='fw-body-sm'>Supported by sustained disinflation toward 2% Core PCE or material labor-market softening. Lower real yield expectations ease USD strength and expand macro liquidity sensitivity.</p>
          </div>
        </div>

        <div class='fw-panel'>
          <div class='fw-panel-head'>
            <h2 class='fw-h2'>FOMC Meeting Schedule &amp; Rate Decision History</h2>
            <a class='fw-link' href='https://www.federalreserve.gov/monetarypolicy/fomccalendars.htm' rel='noopener noreferrer' target='_blank'>Official Federal Reserve Calendar</a>
          </div>
          <div class='fw-table-wrap'>
            <table class='fw-table'>
              <thead>
                <tr>
                  <th>Meeting Dates</th>
                  <th>Decision Time</th>
                  <th>SEP</th>
                  <th>Status</th>
                  <th>Verified Target Range</th>
                  <th>Official Link</th>
                </tr>
              </thead>
              <tbody id='fw-fomc-tbody'></tbody>
            </table>
          </div>
        </div>
      </section>

      <!-- FORECAST TRACKER VIEW -->
      <section class='fw-view' data-section='tracker' id='view-tracker'>
        <div class='fw-section-head'>
          <div>
            <h1 class='fw-h1'>Forecast Accuracy Tracker</h1>
            <p class='fw-muted'>Log directional forecasts vs. actual prints in LocalStorage with full CSV backup.</p>
          </div>
          <div class='fw-head-actions'>
            <label class='fw-btn fw-btn-secondary fw-file-label'>
              Import CSV
              <input accept='.csv,text/csv' hidden='hidden' id='fw-tracker-import-csv' type='file'/>
            </label>
            <button class='fw-btn fw-btn-primary' id='fw-tracker-export-csv' type='button'>Export CSV</button>
          </div>
        </div>

        <div class='fw-kpi-grid' id='fw-tracker-stats'></div>

        <div class='fw-panel'>
          <h2 class='fw-h2'>Record Forecast Outcome</h2>
          <div class='fw-form-grid'>
            <div>
              <label class='fw-label' for='fw-tr-title'>Event Title</label>
              <input class='fw-input' id='fw-tr-title' placeholder='e.g. US Core CPI m/m' type='text'/>
            </div>
            <div>
              <label class='fw-label' for='fw-tr-ccy'>Currency</label>
              <input class='fw-input' id='fw-tr-ccy' maxlength='6' type='text' value='USD'/>
            </div>
            <div>
              <label class='fw-label' for='fw-tr-date'>Release Date</label>
              <input class='fw-input' id='fw-tr-date' type='date'/>
            </div>
            <div>
              <label class='fw-label' for='fw-tr-forecast'>Forecast</label>
              <input class='fw-input' id='fw-tr-forecast' step='any' type='number'/>
            </div>
            <div>
              <label class='fw-label' for='fw-tr-actual'>Actual</label>
              <input class='fw-input' id='fw-tr-actual' step='any' type='number'/>
            </div>
            <div>
              <label class='fw-label' for='fw-tr-prev'>Previous</label>
              <input class='fw-input' id='fw-tr-prev' step='any' type='number'/>
            </div>
          </div>
          <div class='fw-calc-actions'>
            <button class='fw-btn fw-btn-primary' id='fw-tr-add-btn' type='button'>Add Accuracy Record</button>
          </div>
        </div>

        <div class='fw-panel'>
          <h2 class='fw-h2'>Historical Forecast Records</h2>
          <div class='fw-table-wrap'>
            <table class='fw-table'>
              <thead>
                <tr>
                  <th>Date</th>
                  <th>CCY</th>
                  <th>Event</th>
                  <th>Forecast</th>
                  <th>Actual</th>
                  <th>Previous</th>
                  <th>Result</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody id='fw-tracker-tbody'></tbody>
            </table>
          </div>
          <div class='fw-empty' hidden='hidden' id='fw-tracker-empty'>No forecast accuracy records saved yet.</div>
        </div>
      </section>

      <!-- ALERTS AND SETTINGS VIEW -->
      <section class='fw-view' data-section='alerts' id='view-alerts'>
        <div class='fw-section-head'>
          <div>
            <h1 class='fw-h1'>Browser Alerts &amp; Reminder Settings</h1>
            <p class='fw-muted'>Client-side Web Notifications powered by LocalStorage countdown checks.</p>
          </div>
        </div>

        <div class='fw-two-col'>
          <div class='fw-panel'>
            <h2 class='fw-h2'>Notification Controls</h2>
            <p class='fw-body-sm'>Browser notifications require explicit user permission and HTTPS. Because Blogger operates purely client-side without a push server, this browser tab must remain open for scheduled LocalStorage reminders to fire.</p>
            <div class='fw-form-stack'>
              <div class='fw-kv-row'>
                <span>Browser Permission State</span>
                <strong id='fw-notif-perm'>Checking...</strong>
              </div>
              <div class='fw-kv-row'>
                <span>Alert Engine Status</span>
                <strong id='fw-notif-status'>Disabled</strong>
              </div>
              <div>
                <label class='fw-label' for='fw-notif-lead'>Reminder Lead Time (minutes before release)</label>
                <select class='fw-select' id='fw-notif-lead'>
                  <option value='5'>5 minutes</option>
                  <option value='15'>15 minutes</option>
                  <option value='30'>30 minutes</option>
                  <option value='60'>60 minutes</option>
                </select>
              </div>
              <div class='fw-checkbox-row'>
                <label><input checked='checked' class='fw-impact-chk' type='checkbox' value='High'/> High Impact</label>
                <label><input class='fw-impact-chk' type='checkbox' value='Medium'/> Medium Impact</label>
                <label><input class='fw-impact-chk' type='checkbox' value='Low'/> Low Impact</label>
              </div>
              <div class='fw-calc-actions'>
                <button class='fw-btn fw-btn-primary' id='fw-notif-enable-btn' type='button'>Enable Notifications</button>
                <button class='fw-btn fw-btn-secondary' id='fw-notif-disable-btn' type='button'>Disable</button>
                <button class='fw-btn fw-btn-ghost' id='fw-notif-test-btn' type='button'>Send Test Alert</button>
              </div>
            </div>
          </div>

          <div class='fw-panel'>
            <h2 class='fw-h2'>Watched Event Queue</h2>
            <p class='fw-body-sm'>Toggle the Watch checkbox on any calendar event to receive a targeted alert even if its impact tier is unchecked.</p>
            <div id='fw-watched-queue'></div>
          </div>
        </div>
      </section>

      <!-- BLOGGER POSTS / COMMENTARY VIEW -->
      <section class='fw-view' data-section='posts' id='view-posts'>
        <div class='fw-section-head'>
          <div>
            <h1 class='fw-h1'>Institutional Research Briefs</h1>
            <p class='fw-muted'>Native Blogger posts published on this Blogspot site.</p>
          </div>
        </div>
        <div class='fw-panel' id='fw-blogger-posts-container'>
          <slot-blogger-main/>
        </div>
      </section>
    </main>
  </div>

  <footer class='fw-footer'>
    <span>FedWatch Intelligence · Institutional Economic Intelligence</span>
    <span>Data displayed reflects verified public API responses or manual user records; never fabricated prices.</span>
  </footer>
</div>

<!-- MODAL: ADD / EDIT EVENT -->
<dialog aria-labelledby='fw-event-modal-title' class='fw-modal' id='fw-event-modal'>
  <form class='fw-modal-form' id='fw-event-form' method='dialog'>
    <div class='fw-modal-head'>
      <h2 class='fw-h2' id='fw-event-modal-title'>Add Economic Event</h2>
      <button aria-label='Close modal' class='fw-icon-btn' id='fw-event-close' type='button'>&#10005;</button>
    </div>
    <input id='fw-ev-id' type='hidden'/>
    <div class='fw-form-grid'>
      <div class='fw-col-span-2'>
        <label class='fw-label' for='fw-ev-title'>Event Title</label>
        <input class='fw-input' id='fw-ev-title' required='required' type='text'/>
      </div>
      <div>
        <label class='fw-label' for='fw-ev-ccy'>Currency</label>
        <input class='fw-input' id='fw-ev-ccy' maxlength='6' required='required' type='text' value='USD'/>
      </div>
      <div>
        <label class='fw-label' for='fw-ev-impact'>Impact</label>
        <select class='fw-select' id='fw-ev-impact'>
          <option value='High'>High</option>
          <option value='Medium'>Medium</option>
          <option value='Low'>Low</option>
        </select>
      </div>
      <div>
        <label class='fw-label' for='fw-ev-cat'>Category</label>
        <select class='fw-select' id='fw-ev-cat'>
          <option value='Central Bank'>Central Bank</option>
          <option value='Inflation'>Inflation</option>
          <option value='Labor'>Labor</option>
          <option value='Growth'>Growth</option>
          <option value='Consumption'>Consumption</option>
          <option value='Manufacturing'>Manufacturing</option>
          <option value='Other'>Other</option>
        </select>
      </div>
      <div>
        <label class='fw-label' for='fw-ev-dt'>Date &amp; Time (UTC)</label>
        <input class='fw-input' id='fw-ev-dt' required='required' type='datetime-local'/>
      </div>
      <div>
        <label class='fw-label' for='fw-ev-forecast'>Forecast</label>
        <input class='fw-input' id='fw-ev-forecast' type='text'/>
      </div>
      <div>
        <label class='fw-label' for='fw-ev-previous'>Previous</label>
        <input class='fw-input' id='fw-ev-previous' type='text'/>
      </div>
      <div>
        <label class='fw-label' for='fw-ev-actual'>Actual</label>
        <input class='fw-input' id='fw-ev-actual' type='text'/>
      </div>
      <div>
        <label class='fw-label' for='fw-ev-dir'>Expected Direction</label>
        <select class='fw-select' id='fw-ev-dir'>
          <option value='higher_bullish'>Higher = Bullish USD</option>
          <option value='lower_bullish'>Lower = Bullish USD</option>
          <option value='neutral'>Neutral</option>
        </select>
      </div>
      <div class='fw-col-span-2'>
        <label class='fw-label' for='fw-ev-notes'>Analyst Notes</label>
        <textarea class='fw-textarea' id='fw-ev-notes' rows='2'></textarea>
      </div>
    </div>
    <div class='fw-modal-foot'>
      <button class='fw-btn fw-btn-ghost' id='fw-ev-cancel' type='button'>Cancel</button>
      <button class='fw-btn fw-btn-primary' type='submit'>Save Event</button>
    </div>
  </form>
</dialog>

<!-- MODAL: VERIFY MACRO STATE -->
<dialog aria-labelledby='fw-verify-modal-title' class='fw-modal' id='fw-verify-modal'>
  <form class='fw-modal-form' id='fw-verify-form' method='dialog'>
    <div class='fw-modal-head'>
      <h2 class='fw-h2' id='fw-verify-modal-title'>Verify Macro &amp; Fed Policy Values</h2>
      <button aria-label='Close modal' class='fw-icon-btn' id='fw-verify-close' type='button'>&#10005;</button>
    </div>
    <p class='fw-body-sm'>Because Federal Reserve pages block browser CORS on Blogspot, enter verified values directly from federalreserve.gov.</p>
    <div class='fw-form-grid'>
      <div>
        <label class='fw-label' for='fw-vf-lower'>Fed Target Lower (%)</label>
        <input class='fw-input' id='fw-vf-lower' placeholder='e.g. 4.25' step='0.05' type='number'/>
      </div>
      <div>
        <label class='fw-label' for='fw-vf-upper'>Fed Target Upper (%)</label>
        <input class='fw-input' id='fw-vf-upper' placeholder='e.g. 4.50' step='0.05' type='number'/>
      </div>
      <div>
        <label class='fw-label' for='fw-vf-fed-outlook'>Fed Policy Stance</label>
        <input class='fw-input' id='fw-vf-fed-outlook' placeholder='e.g. Data-Dependent Hold' type='text'/>
      </div>
      <div>
        <label class='fw-label' for='fw-vf-usd-outlook'>USD Economic Outlook</label>
        <input class='fw-input' id='fw-vf-usd-outlook' placeholder='e.g. Neutral / Yield Supported' type='text'/>
      </div>
      <div class='fw-col-span-2'>
        <label class='fw-label' for='fw-vf-risk'>Market Risk Sentiment</label>
        <input class='fw-input' id='fw-vf-risk' placeholder='e.g. Balanced / Defensive' type='text'/>
      </div>
    </div>
    <div class='fw-modal-foot'>
      <button class='fw-btn fw-btn-ghost' id='fw-vf-clear' type='button'>Reset to Unavailable</button>
      <button class='fw-btn fw-btn-primary' type='submit'>Save Verified State</button>
    </div>
  </form>
</dialog>

<!-- MODAL: IMPORT JSON -->
<dialog aria-labelledby='fw-import-modal-title' class='fw-modal' id='fw-import-modal'>
  <form class='fw-modal-form' id='fw-import-form' method='dialog'>
    <div class='fw-modal-head'>
      <h2 class='fw-h2' id='fw-import-modal-title'>Import Economic Events (JSON)</h2>
      <button aria-label='Close modal' class='fw-icon-btn' id='fw-import-close' type='button'>&#10005;</button>
    </div>
    <p class='fw-body-sm'>Paste an array of event objects with title, currency, impact, timestampUtc (ISO-8601). Duplicate events are skipped automatically.</p>
    <textarea class='fw-textarea fw-mono' id='fw-import-json-text' placeholder='[{"title":"U.S. CPI y/y","currency":"USD","impact":"High","category":"Inflation","timestampUtc":"2026-12-10T13:30:00Z","forecast":"2.6%","previous":"2.5%"}]' rows='6'></textarea>
    <div class='fw-error-text' id='fw-import-error'></div>
    <div class='fw-modal-foot'>
      <button class='fw-btn fw-btn-ghost' id='fw-import-cancel' type='button'>Cancel</button>
      <button class='fw-btn fw-btn-primary' type='submit'>Validate &amp; Import</button>
    </div>
  </form>
</dialog>`;
}

export function generateBloggerSkinCss(): string {
  return `/* FedWatch Intelligence — Institutional Terminal Skin */
:root {
  --fw-bg: #080d16;
  --fw-surface: #0f172a;
  --fw-surface-2: #162033;
  --fw-border: rgba(148, 163, 184, 0.16);
  --fw-text: #f1f5f9;
  --fw-muted: #94a3b8;
  --fw-blue: #3b82f6;
  --fw-blue-soft: rgba(59, 130, 246, 0.14);
  --fw-green: #22c55e;
  --fw-red: #ef4444;
  --fw-amber: #f59e0b;
  --fw-font-sans: "DM Sans", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
  --fw-font-display: "Plus Jakarta Sans", "DM Sans", sans-serif;
  --fw-font-mono: "JetBrains Mono", ui-monospace, SFMono-Regular, monospace;
}
* { box-sizing: border-box; }
html, body {
  margin: 0;
  padding: 0;
  background: var(--fw-bg);
  color: var(--fw-text);
  font-family: var(--fw-font-sans);
  font-size: 14px;
  line-height: 1.5;
  -webkit-font-smoothing: antialiased;
}
a { color: #60a5fa; text-decoration: none; }
a:hover { text-decoration: underline; }
.fw-shell { min-height: 100vh; display: flex; flex-direction: column; }
.fw-topbar {
  height: 60px;
  padding: 0 24px;
  background: var(--fw-surface);
  border-bottom: 1px solid var(--fw-border);
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 24px;
  position: sticky;
  top: 0;
  z-index: 40;
}
.fw-topbar-left { display: flex; align-items: center; gap: 12px; }
.fw-brand {
  font-family: var(--fw-font-display);
  font-size: 17px;
  font-weight: 700;
  color: var(--fw-text);
  white-space: nowrap;
  letter-spacing: -0.01em;
}
.fw-topnav { display: flex; align-items: center; gap: 20px; }
.fw-topnav-link {
  background: transparent;
  border: none;
  color: var(--fw-muted);
  font-family: var(--fw-font-sans);
  font-size: 13px;
  font-weight: 500;
  padding: 6px 2px;
  cursor: pointer;
  white-space: nowrap;
  border-bottom: 2px solid transparent;
}
.fw-topnav-link:hover { color: var(--fw-text); }
.fw-topnav-link.is-active { color: #60a5fa; border-bottom-color: var(--fw-blue); }
.fw-mobile-toggle { display: none; }
.fw-workspace { display: flex; flex: 1; min-height: calc(100vh - 104px); }
.fw-sidebar {
  width: 256px;
  flex-shrink: 0;
  background: var(--fw-surface);
  border-right: 1px solid var(--fw-border);
  padding: 20px 16px;
  display: flex;
  flex-direction: column;
  gap: 20px;
}
.fw-brand-sub { font-size: 12px; color: var(--fw-muted); }
.fw-clock {
  margin-top: 6px;
  font-family: var(--fw-font-mono);
  font-size: 12px;
  color: #93c5fd;
  font-variant-numeric: tabular-nums;
}
.fw-nav-group { display: flex; flex-direction: column; gap: 4px; }
.fw-nav-item {
  width: 100%;
  text-align: left;
  background: transparent;
  border: 1px solid transparent;
  color: var(--fw-muted);
  padding: 9px 12px;
  border-radius: 6px;
  font-size: 13px;
  font-weight: 500;
  cursor: pointer;
  transition: background 150ms ease, color 150ms ease;
}
.fw-nav-item:hover { background: var(--fw-surface-2); color: var(--fw-text); }
.fw-nav-item.is-active {
  background: var(--fw-blue-soft);
  border-color: rgba(59, 130, 246, 0.35);
  color: #93c5fd;
}
.fw-sidebar-footer { margin-top: auto; padding-top: 16px; border-top: 1px solid var(--fw-border); }
.fw-sidebar-note { margin-top: 10px; font-size: 11px; color: var(--fw-muted); }
.fw-main { flex: 1; padding: 24px; min-width: 0; max-width: 1380px; }
.fw-view { display: none; }
.fw-view.is-active { display: block; }
.fw-section-head {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-start;
  justify-content: space-between;
  gap: 16px;
  margin-bottom: 20px;
}
.fw-h1 {
  margin: 0;
  font-family: var(--fw-font-display);
  font-size: 22px;
  font-weight: 700;
  color: var(--fw-text);
}
.fw-h2 {
  margin: 0 0 12px 0;
  font-family: var(--fw-font-display);
  font-size: 15px;
  font-weight: 600;
  color: var(--fw-text);
}
.fw-muted { margin: 4px 0 0 0; font-size: 13px; color: var(--fw-muted); }
.fw-muted-sm { font-size: 12px; color: var(--fw-muted); }
.fw-body-sm { font-size: 13px; color: #cbd5e1; margin: 0 0 12px 0; }
.fw-head-actions { display: flex; gap: 10px; flex-wrap: wrap; }
.fw-kpi-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
  gap: 14px;
  margin-bottom: 20px;
}
.fw-card {
  background: var(--fw-surface);
  border: 1px solid var(--fw-border);
  border-radius: 8px;
  padding: 16px;
}
.fw-card-kicker { font-size: 12px; color: var(--fw-muted); margin-bottom: 6px; }
.fw-card-val {
  font-family: var(--fw-font-mono);
  font-size: 20px;
  font-weight: 600;
  color: var(--fw-text);
  font-variant-numeric: tabular-nums;
}
.fw-card-meta { margin-top: 8px; font-size: 12px; color: var(--fw-muted); }
.fw-panel {
  background: var(--fw-surface);
  border: 1px solid var(--fw-border);
  border-radius: 8px;
  padding: 18px;
  margin-bottom: 20px;
}
.fw-panel-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 12px;
}
.fw-btn {
  border-radius: 6px;
  padding: 8px 14px;
  font-family: var(--fw-font-sans);
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
  border: 1px solid transparent;
  white-space: nowrap;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-height: 36px;
}
.fw-btn-primary { background: var(--fw-blue); color: #ffffff; }
.fw-btn-primary:hover { background: #2563eb; }
.fw-btn-secondary { background: var(--fw-surface-2); color: var(--fw-text); border-color: var(--fw-border); }
.fw-btn-secondary:hover { border-color: #475569; }
.fw-btn-ghost { background: transparent; color: var(--fw-muted); border-color: var(--fw-border); }
.fw-btn-ghost:hover { color: var(--fw-text); }
.fw-btn-sm { padding: 4px 8px; font-size: 12px; min-height: 28px; }
.fw-icon-btn {
  background: transparent;
  border: 1px solid var(--fw-border);
  color: var(--fw-text);
  border-radius: 6px;
  width: 34px;
  height: 34px;
  cursor: pointer;
}
.fw-toolbar { display: flex; flex-direction: column; gap: 12px; margin-bottom: 16px; }
.fw-segmented {
  display: inline-flex;
  flex-wrap: wrap;
  gap: 4px;
  background: var(--fw-surface);
  border: 1px solid var(--fw-border);
  padding: 4px;
  border-radius: 8px;
  align-self: flex-start;
}
.fw-seg-btn {
  background: transparent;
  border: none;
  color: var(--fw-muted);
  padding: 6px 12px;
  border-radius: 6px;
  font-size: 12px;
  font-weight: 600;
  cursor: pointer;
}
.fw-seg-btn.is-active { background: var(--fw-blue); color: #ffffff; }
.fw-filter-row {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
  gap: 10px;
}
.fw-input, .fw-select, .fw-textarea {
  width: 100%;
  background: #0b1220;
  border: 1px solid var(--fw-border);
  color: var(--fw-text);
  border-radius: 6px;
  padding: 8px 10px;
  font-family: var(--fw-font-sans);
  font-size: 13px;
}
.fw-mono { font-family: var(--fw-font-mono); font-variant-numeric: tabular-nums; }
.fw-table-wrap { overflow-x: auto; }
.fw-table { width: 100%; border-collapse: collapse; font-size: 13px; }
.fw-table th {
  text-align: left;
  padding: 10px 8px;
  font-size: 12px;
  font-weight: 600;
  color: var(--fw-muted);
  border-bottom: 1px solid var(--fw-border);
  white-space: nowrap;
}
.fw-table td {
  padding: 10px 8px;
  border-bottom: 1px solid rgba(148, 163, 184, 0.08);
  vertical-align: middle;
}
.fw-table tr:hover td { background: rgba(30, 41, 59, 0.45); }
.fw-row-done td { opacity: 0.65; }
.fw-impact { font-weight: 600; font-size: 12px; white-space: nowrap; }
.fw-impact-High { color: var(--fw-red); }
.fw-impact-Medium { color: var(--fw-amber); }
.fw-impact-Low { color: var(--fw-muted); }
.fw-bullish { color: var(--fw-green); }
.fw-bearish { color: var(--fw-red); }
.fw-warn { color: var(--fw-amber); }
.fw-two-col { display: grid; grid-template-columns: repeat(auto-fit, minmax(300px, 1fr)); gap: 16px; margin-bottom: 16px; }
.fw-three-col { display: grid; grid-template-columns: repeat(auto-fit, minmax(260px, 1fr)); gap: 16px; margin-bottom: 16px; }
.fw-scenario-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(300px, 1fr)); gap: 16px; }
.fw-form-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 12px; }
.fw-col-span-2 { grid-column: span 2; }
.fw-form-stack { display: flex; flex-direction: column; gap: 12px; }
.fw-label { display: block; font-size: 12px; color: var(--fw-muted); margin-bottom: 4px; }
.fw-calc-actions { display: flex; gap: 10px; flex-wrap: wrap; margin-top: 14px; }
.fw-kv-row { display: flex; justify-content: space-between; padding: 8px 0; border-bottom: 1px solid rgba(148,163,184,0.1); }
.fw-source-list { display: grid; grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); gap: 12px; }
.fw-source-item {
  border: 1px solid var(--fw-border);
  border-radius: 6px;
  padding: 12px;
  background: #0b1220;
}
.fw-banner-status {
  display: none;
  margin-bottom: 16px;
  padding: 10px 14px;
  border-radius: 6px;
  border: 1px solid rgba(59, 130, 246, 0.35);
  background: var(--fw-blue-soft);
  font-size: 13px;
}
.fw-banner-status.is-visible { display: block; }
.fw-empty { padding: 24px; text-align: center; color: var(--fw-muted); font-size: 13px; }
.fw-error-text { color: var(--fw-red); font-size: 12px; margin-top: 8px; }
.fw-modal {
  background: var(--fw-surface);
  color: var(--fw-text);
  border: 1px solid var(--fw-border);
  border-radius: 10px;
  padding: 0;
  max-width: 560px;
  width: 92vw;
}
.fw-modal::backdrop { background: rgba(2, 6, 23, 0.78); }
.fw-modal-form { padding: 20px; }
.fw-modal-head { display: flex; align-items: center; justify-content: space-between; margin-bottom: 12px; }
.fw-modal-foot { display: flex; justify-content: flex-end; gap: 10px; margin-top: 16px; }
.fw-checkbox-row { display: flex; gap: 16px; flex-wrap: wrap; font-size: 13px; }
.fw-footer {
  padding: 14px 24px;
  border-top: 1px solid var(--fw-border);
  background: var(--fw-surface);
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  gap: 12px;
  font-size: 12px;
  color: var(--fw-muted);
}
@media (max-width: 960px) {
  .fw-topnav { display: none; }
  .fw-mobile-toggle { display: inline-flex; align-items: center; justify-content: center; }
  .fw-sidebar {
    position: fixed;
    left: -280px;
    top: 60px;
    bottom: 0;
    z-index: 50;
    transition: left 180ms ease;
  }
  .fw-sidebar.is-open { left: 0; }
  .fw-main { padding: 16px; }
  .fw-form-grid { grid-template-columns: 1fr; }
  .fw-col-span-2 { grid-column: span 1; }
}`;
}

export function generateBloggerVanillaJs(): string {
  return `(function () {
  'use strict';

  var STORAGE_KEYS = {
    events: 'fw_blogger_events_v1',
    macro: 'fw_blogger_macro_v1',
    tracker: 'fw_blogger_tracker_v1',
    notif: 'fw_blogger_notif_v1',
    tz: 'fw_blogger_tz_v1'
  };

  var TREASURY_API = 'https://api.fiscaldata.treasury.gov/services/api/fiscal_service/v2/accounting/od/avg_interest_rates?sort=-record_date&page[size]=8';

  function sanitizeText(val, maxLen) {
    if (typeof val !== 'string') return '';
    return val.replace(/[\\u0000-\\u001F\\u007F]/g, ' ').replace(/[<>]/g, '').trim().slice(0, maxLen || 300);
  }

  function el(tag, className, text) {
    var node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined && text !== null) node.textContent = String(text);
    return node;
  }

  function loadJson(key, fallback) {
    try {
      var raw = localStorage.getItem(key);
      if (!raw) return fallback;
      return JSON.parse(raw);
    } catch (e) {
      return fallback;
    }
  }

  function saveJson(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch (e) {
      showGlobalStatus('LocalStorage quota warning: unable to save changes locally.');
    }
  }

  function showGlobalStatus(msg) {
    var box = document.getElementById('fw-global-status');
    if (!box) return;
    box.textContent = sanitizeText(msg, 240);
    box.classList.add('is-visible');
    window.clearTimeout(showGlobalStatus._t);
    showGlobalStatus._t = window.setTimeout(function () {
      box.classList.remove('is-visible');
    }, 6000);
  }

  function defaultEvents() {
    var now = new Date();
    function isoOffset(days, h, m) {
      return new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() + days, h, m, 0)).toISOString();
    }
    return [
      { id: 'ref-fomc', title: 'FOMC Federal Funds Rate Decision & Statement', currency: 'USD', impact: 'High', category: 'Central Bank', timestampUtc: isoOffset(1, 19, 0), forecast: '', previous: '', actual: '', expectedDirection: 'higher_bullish', source: 'Federal Reserve Calendar', completed: false, notes: 'Official 14:00 ET release; verify directly on federalreserve.gov.' },
      { id: 'ref-cpi', title: 'U.S. Consumer Price Index (CPI m/m)', currency: 'USD', impact: 'High', category: 'Inflation', timestampUtc: isoOffset(2, 13, 30), forecast: '', previous: '', actual: '', expectedDirection: 'higher_bullish', source: 'BLS Schedule (Manual)', completed: false, notes: 'Enter consensus forecast and actual print.' },
      { id: 'ref-claims', title: 'U.S. Initial Jobless Claims', currency: 'USD', impact: 'Medium', category: 'Labor', timestampUtc: isoOffset(2, 13, 30), forecast: '', previous: '', actual: '', expectedDirection: 'lower_bullish', source: 'Dept. of Labor (Manual)', completed: false, notes: 'Lower claims generally imply tighter labor conditions.' },
      { id: 'ref-retail', title: 'U.S. Advance Monthly Retail Sales (m/m)', currency: 'USD', impact: 'High', category: 'Consumption', timestampUtc: isoOffset(5, 13, 30), forecast: '', previous: '', actual: '', expectedDirection: 'higher_bullish', source: 'Census Bureau (Manual)', completed: false, notes: 'Key GDP consumption input.' }
    ];
  }

  var state = {
    view: 'overview',
    range: 'next7days',
    search: '',
    currency: 'ALL',
    impact: 'ALL',
    category: 'ALL',
    sort: 'timestamp_asc',
    tz: localStorage.getItem(STORAGE_KEYS.tz) || 'local',
    events: loadJson(STORAGE_KEYS.events, null) || defaultEvents(),
    macro: loadJson(STORAGE_KEYS.macro, {
      fedRateLower: null,
      fedRateUpper: null,
      fedOutlook: null,
      usdOutlook: null,
      riskSentiment: null,
      treasuryDate: null,
      treasuryRates: [],
      lastChecked: null,
      treasuryStatus: 'idle',
      treasuryError: null
    }),
    tracker: loadJson(STORAGE_KEYS.tracker, []),
    notif: loadJson(STORAGE_KEYS.notif, {
      enabled: false,
      leadMinutes: 15,
      impacts: ['High'],
      watchedIds: [],
      firedKeys: []
    })
  };

  var FOMC_MEETINGS = [
    { dates: 'Dec 8-9, 2026', utc: '2026-12-09T19:00:00Z', sep: 'Yes', status: 'Upcoming', rate: 'DATA UNAVAILABLE' },
    { dates: 'Jan 26-27, 2027', utc: '2027-01-27T19:00:00Z', sep: 'No', status: 'Upcoming', rate: 'DATA UNAVAILABLE' },
    { dates: 'Mar 16-17, 2027', utc: '2027-03-17T18:00:00Z', sep: 'Yes', status: 'Upcoming', rate: 'DATA UNAVAILABLE' },
    { dates: 'Apr 27-28, 2027', utc: '2027-04-28T18:00:00Z', sep: 'No', status: 'Upcoming', rate: 'DATA UNAVAILABLE' }
  ];

  function resolveTimeZone() {
    if (state.tz === 'local') {
      try {
        return Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC';
      } catch (e) {
        return 'UTC';
      }
    }
    return state.tz;
  }

  function formatDateTz(iso, tz) {
    var d = new Date(iso);
    if (isNaN(d.getTime())) return 'Invalid';
    try {
      return new Intl.DateTimeFormat('en-GB', { timeZone: tz, year: 'numeric', month: 'short', day: '2-digit' }).format(d);
    } catch (e) {
      return d.toISOString().slice(0, 10);
    }
  }

  function formatTimeTz(iso, tz) {
    var d = new Date(iso);
    if (isNaN(d.getTime())) return '--:--';
    try {
      return new Intl.DateTimeFormat('en-GB', { timeZone: tz, hour: '2-digit', minute: '2-digit', hour12: false }).format(d);
    } catch (e) {
      return d.toISOString().slice(11, 16);
    }
  }

  function dayKeyTz(dateObj, tz) {
    try {
      var parts = new Intl.DateTimeFormat('en-CA', { timeZone: tz, year: 'numeric', month: '2-digit', day: '2-digit' }).formatToParts(dateObj);
      var y = parts.find(function (p) { return p.type === 'year'; }).value;
      var m = parts.find(function (p) { return p.type === 'month'; }).value;
      var d = parts.find(function (p) { return p.type === 'day'; }).value;
      return y + '-' + m + '-' + d;
    } catch (e) {
      return dateObj.toISOString().slice(0, 10);
    }
  }

  function formatCountdown(iso) {
    var target = new Date(iso).getTime();
    if (isNaN(target)) return 'Invalid';
    var diff = target - Date.now();
    if (diff <= 0) {
      var mins = Math.floor(Math.abs(diff) / 60000);
      if (mins < 60) return mins === 0 ? 'Now' : mins + 'm ago';
      var hrs = Math.floor(mins / 60);
      if (hrs < 24) return hrs + 'h ago';
      return Math.floor(hrs / 24) + 'd ago';
    }
    var sec = Math.floor(diff / 1000);
    var d = Math.floor(sec / 86400);
    var h = Math.floor((sec % 86400) / 3600);
    var m = Math.floor((sec % 3600) / 60);
    var s = sec % 60;
    if (d > 0) return d + 'd ' + String(h).padStart(2, '0') + 'h ' + String(m).padStart(2, '0') + 'm';
    return String(h).padStart(2, '0') + 'h ' + String(m).padStart(2, '0') + 'm ' + String(s).padStart(2, '0') + 's';
  }

  function makeCard(kicker, value, meta, toneClass) {
    var card = el('div', 'fw-card');
    card.appendChild(el('div', 'fw-card-kicker', kicker));
    card.appendChild(el('div', 'fw-card-val ' + (toneClass || ''), value));
    card.appendChild(el('div', 'fw-card-meta', meta));
    return card;
  }

  function renderOverview() {
    var tz = resolveTimeZone();
    var container = document.getElementById('fw-overview-cards');
    container.innerHTML = '';

    var m = state.macro;
    var rateText = (m.fedRateLower !== null && m.fedRateUpper !== null)
      ? m.fedRateLower.toFixed(2) + '% - ' + m.fedRateUpper.toFixed(2) + '%'
      : 'DATA UNAVAILABLE';

    var upcomingHigh = state.events
      .filter(function (ev) { return ev.impact === 'High' && !ev.completed && new Date(ev.timestampUtc).getTime() >= Date.now() - 3600000; })
      .sort(function (a, b) { return new Date(a.timestampUtc).getTime() - new Date(b.timestampUtc).getTime(); });

    var nextHigh = upcomingHigh[0];
    var nextFomc = FOMC_MEETINGS[0];

    container.appendChild(makeCard('Federal Reserve Interest-Rate Outlook', m.fedOutlook || 'DATA UNAVAILABLE', m.fedOutlook ? 'Manual / Verified' : 'Verify via FOMC statement'));
    container.appendChild(makeCard('Next FOMC Meeting', nextFomc.dates, formatDateTz(nextFomc.utc, tz) + ' · Scheduled Reference'));
    container.appendChild(makeCard('Current Fed Policy Rate', rateText, m.fedRateLower !== null ? 'Manual / Verified' : 'CORS blocked on federalreserve.gov', m.fedRateLower === null ? 'fw-warn' : ''));
    container.appendChild(makeCard('Next High-Impact Event', nextHigh ? nextHigh.title : 'None Scheduled', nextHigh ? formatDateTz(nextHigh.timestampUtc, tz) + ' · ' + formatCountdown(nextHigh.timestampUtc) : 'Add event in Calendar'));
    container.appendChild(makeCard('High-Impact Event Count', String(upcomingHigh.length), 'Upcoming active calendar entries'));
    container.appendChild(makeCard('USD Economic Outlook', m.usdOutlook || 'DATA UNAVAILABLE', m.usdOutlook ? 'Manual / Verified' : 'Set via Verify Macro State'));
    container.appendChild(makeCard('Market Risk Sentiment', m.riskSentiment || 'DATA UNAVAILABLE', m.riskSentiment ? 'Manual / Verified' : 'Set via Verify Macro State'));

    var srcList = document.getElementById('fw-source-status-list');
    srcList.innerHTML = '';
    var sources = [
      {
        name: 'U.S. Treasury Fiscal Data API',
        state: m.treasuryStatus === 'verified' ? 'LIVE PUBLIC API · ' + (m.treasuryDate || '') : (m.treasuryError || 'Click Refresh Sources to probe'),
        detail: m.treasuryRates && m.treasuryRates.length
          ? m.treasuryRates.map(function (r) { return r.securityType + ': ' + r.ratePct + '%'; }).join(' | ')
          : 'Official CORS-supported U.S. government JSON endpoint.'
      },
      {
        name: 'Federal Reserve / FRED / BLS / BEA',
        state: 'CORS BLOCKED OR API KEY REQUIRED',
        detail: 'Blogger JavaScript cannot bypass cross-origin restrictions or hide private keys. Use official links and Verify / Import tools.'
      }
    ];
    sources.forEach(function (s) {
      var box = el('div', 'fw-source-item');
      box.appendChild(el('div', 'fw-card-kicker', s.name));
      box.appendChild(el('div', 'fw-mono', s.state));
      box.appendChild(el('div', 'fw-card-meta', s.detail));
      srcList.appendChild(box);
    });

    document.getElementById('fw-last-sync-label').textContent = 'Last Checked: ' + (m.lastChecked ? formatDateTz(m.lastChecked, tz) + ' ' + formatTimeTz(m.lastChecked, tz) : 'Never');

    var upBody = document.getElementById('fw-overview-upcoming-body');
    upBody.innerHTML = '';
    upcomingHigh.slice(0, 5).forEach(function (ev) {
      var tr = el('tr');
      tr.appendChild(el('td', 'fw-mono', formatDateTz(ev.timestampUtc, tz)));
      tr.appendChild(el('td', 'fw-mono', formatTimeTz(ev.timestampUtc, tz)));
      tr.appendChild(el('td', 'fw-mono', ev.currency));
      tr.appendChild(el('td', 'fw-impact fw-impact-' + ev.impact, ev.impact));
      tr.appendChild(el('td', '', ev.title));
      tr.appendChild(el('td', 'fw-mono', ev.forecast || '--'));
      tr.appendChild(el('td', 'fw-mono', ev.actual || 'Pending'));
      var cdCell = el('td', 'fw-mono');
      cdCell.setAttribute('data-countdown-iso', ev.timestampUtc);
      cdCell.textContent = formatCountdown(ev.timestampUtc);
      tr.appendChild(cdCell);
      upBody.appendChild(tr);
    });
    if (upcomingHigh.length === 0) {
      var emptyTr = el('tr');
      var td = el('td', 'fw-muted', 'No upcoming high-impact events. Add events inside Economic Calendar.');
      td.colSpan = 8;
      emptyTr.appendChild(td);
      upBody.appendChild(emptyTr);
    }
  }

  function getFilteredSortedEvents() {
    var tz = resolveTimeZone();
    var now = new Date();
    var todayKey = dayKeyTz(now, tz);
    var tomorrowKey = dayKeyTz(new Date(now.getTime() + 86400000), tz);
    var q = state.search.toLowerCase();

    var filtered = state.events.filter(function (ev) {
      var d = new Date(ev.timestampUtc);
      if (isNaN(d.getTime())) return false;
      var k = dayKeyTz(d, tz);
      if (state.range === 'today' && k !== todayKey) return false;
      if (state.range === 'tomorrow' && k !== tomorrowKey) return false;
      if (state.range === 'next7days') {
        if (d.getTime() < now.getTime() - 43200000 || d.getTime() > now.getTime() + 7 * 86400000) return false;
      }
      if (state.range === 'week') {
        var mid = new Date(todayKey + 'T00:00:00Z').getTime();
        var dow = new Date(mid).getUTCDay();
        var sinceMon = dow === 0 ? 6 : dow - 1;
        var wStart = new Date(mid - sinceMon * 86400000).toISOString().slice(0, 10);
        var wEnd = new Date(mid + (6 - sinceMon) * 86400000).toISOString().slice(0, 10);
        if (k < wStart || k > wEnd) return false;
      }
      if (state.currency !== 'ALL' && ev.currency !== state.currency) return false;
      if (state.impact !== 'ALL' && ev.impact !== state.impact) return false;
      if (state.category !== 'ALL' && ev.category !== state.category) return false;
      if (q) {
        var hay = (ev.title + ' ' + ev.currency + ' ' + ev.source + ' ' + ev.notes).toLowerCase();
        if (hay.indexOf(q) === -1) return false;
      }
      return true;
    });

    var impactOrder = { High: 3, Medium: 2, Low: 1 };
    filtered.sort(function (a, b) {
      if (state.sort === 'timestamp_desc') return new Date(b.timestampUtc).getTime() - new Date(a.timestampUtc).getTime();
      if (state.sort === 'impact_desc') return (impactOrder[b.impact] || 0) - (impactOrder[a.impact] || 0);
      return new Date(a.timestampUtc).getTime() - new Date(b.timestampUtc).getTime();
    });
    return filtered;
  }

  function renderCalendar() {
    var tz = resolveTimeZone();
    var list = getFilteredSortedEvents();
    var tbody = document.getElementById('fw-cal-tbody');
    var empty = document.getElementById('fw-cal-empty');
    tbody.innerHTML = '';

    if (list.length === 0) {
      empty.hidden = false;
      return;
    }
    empty.hidden = true;

    list.forEach(function (ev) {
      var tr = el('tr', ev.completed ? 'fw-row-done' : '');
      tr.appendChild(el('td', 'fw-mono', formatDateTz(ev.timestampUtc, tz)));
      tr.appendChild(el('td', 'fw-mono', formatTimeTz(ev.timestampUtc, tz)));
      tr.appendChild(el('td', 'fw-mono', ev.currency));
      tr.appendChild(el('td', 'fw-impact fw-impact-' + ev.impact, ev.impact));

      var titleTd = el('td');
      titleTd.appendChild(el('div', '', ev.title));
      if (ev.notes) titleTd.appendChild(el('div', 'fw-muted-sm', ev.notes));
      tr.appendChild(titleTd);

      tr.appendChild(el('td', 'fw-mono', ev.forecast || '--'));
      tr.appendChild(el('td', 'fw-mono', ev.previous || '--'));
      tr.appendChild(el('td', 'fw-mono', ev.actual || 'Pending'));

      var cdTd = el('td', 'fw-mono');
      cdTd.setAttribute('data-countdown-iso', ev.timestampUtc);
      cdTd.textContent = formatCountdown(ev.timestampUtc);
      tr.appendChild(cdTd);

      tr.appendChild(el('td', 'fw-muted-sm', ev.source));

      var actTd = el('td');
      var editBtn = el('button', 'fw-btn fw-btn-ghost fw-btn-sm', 'Edit');
      editBtn.type = 'button';
      editBtn.addEventListener('click', function () { openEventModal(ev); });

      var doneBtn = el('button', 'fw-btn fw-btn-ghost fw-btn-sm', ev.completed ? 'Reopen' : 'Done');
      doneBtn.type = 'button';
      doneBtn.addEventListener('click', function () {
        ev.completed = !ev.completed;
        saveJson(STORAGE_KEYS.events, state.events);
        renderAll();
      });

      var delBtn = el('button', 'fw-btn fw-btn-ghost fw-btn-sm', 'Del');
      delBtn.type = 'button';
      delBtn.addEventListener('click', function () {
        state.events = state.events.filter(function (item) { return item.id !== ev.id; });
        saveJson(STORAGE_KEYS.events, state.events);
        renderAll();
      });

      actTd.appendChild(editBtn);
      actTd.appendChild(doneBtn);
      actTd.appendChild(delBtn);
      tr.appendChild(actTd);

      tbody.appendChild(tr);
    });
  }

  function runCalculator() {
    var name = sanitizeText(document.getElementById('fw-calc-name').value, 100) || 'Indicator';
    var dir = document.getElementById('fw-calc-dir').value;
    var actRaw = document.getElementById('fw-calc-actual').value;
    var fctRaw = document.getElementById('fw-calc-forecast').value;
    var prevRaw = document.getElementById('fw-calc-prev').value;
    var unit = sanitizeText(document.getElementById('fw-calc-unit').value, 10);

    var actual = actRaw !== '' ? Number(actRaw) : null;
    var forecast = fctRaw !== '' ? Number(fctRaw) : null;
    var prev = prevRaw !== '' ? Number(prevRaw) : null;

    var aVsF = (actual !== null && forecast !== null) ? Number((actual - forecast).toFixed(4)) : null;
    var aVsP = (actual !== null && prev !== null) ? Number((actual - prev).toFixed(4)) : null;
    var fVsP = (forecast !== null && prev !== null) ? Number((forecast - prev).toFixed(4)) : null;

    var classification = 'Awaiting Actual Release';
    var usdBias = 'Pending';
    if (actual !== null) {
      var ref = aVsF !== null ? aVsF : (aVsP !== null ? aVsP : 0);
      if (Math.abs(ref) < 1e-6) {
        classification = 'In Line with Expectations';
        usdBias = 'Neutral / Mixed';
      } else {
        var higher = ref > 0;
        if (dir === 'higher_bullish') {
          classification = higher ? 'Positive Surprise' : 'Negative Surprise';
          usdBias = higher ? 'Bullish USD' : 'Bearish USD';
        } else if (dir === 'lower_bullish') {
          classification = higher ? 'Negative Surprise' : 'Positive Surprise';
          usdBias = higher ? 'Bearish USD' : 'Bullish USD';
        } else {
          classification = higher ? 'Positive Surprise' : 'Negative Surprise';
          usdBias = 'Neutral / Mixed';
        }
      }
    }

    var out = document.getElementById('fw-calc-result-body');
    out.innerHTML = '';
    var rows = [
      ['Classification', classification],
      ['Configured USD Bias', usdBias],
      ['Actual vs Forecast', aVsF === null ? '--' : (aVsF > 0 ? '+' : '') + aVsF + unit],
      ['Actual vs Previous', aVsP === null ? '--' : (aVsP > 0 ? '+' : '') + aVsP + unit],
      ['Forecast vs Previous', fVsP === null ? '--' : (fVsP > 0 ? '+' : '') + fVsP + unit]
    ];
    rows.forEach(function (pair) {
      var row = el('div', 'fw-kv-row');
      row.appendChild(el('span', 'fw-muted-sm', pair[0]));
      row.appendChild(el('strong', 'fw-mono', pair[1]));
      out.appendChild(row);
    });
    out.appendChild(el('p', 'fw-card-meta', 'Analytical interpretation for ' + name + '. Not a price prediction or trading signal.'));

    var scenarios = [
      { asset: 'XAUUSD (Gold)', items: [
        'USD Strength / Weakness: ' + (usdBias === 'Bullish USD' ? 'Stronger USD acts as a headwind.' : 'Softer USD eases dollar pricing pressure.'),
        'Interest-Rate Expectations: Higher real-yield expectations weigh on non-yielding bullion.',
        'Inflation Surprises & Risk Sentiment: Safe-haven flows can offset yield pressure during risk-off regimes.'
      ]},
      { asset: 'DXY (Dollar Index)', items: [
        'Hawkish Fed Scenarios: Sticky inflation or firm growth reinforces front-end U.S. yield differentials.',
        'Dovish Fed Scenarios: Disinflation or labor cooling pulls forward rate-cut pricing.',
        'Inflation Surprises: Core CPI / PCE surprises reprice FOMC terminal rate expectations.'
      ]},
      { asset: 'BTCUSD (Bitcoin)', items: [
        'Liquidity Conditions: Responds sensitively to net dollar liquidity and Treasury/Fed balance sheet shifts.',
        'Interest-Rate Expectations & Dollar Strength: Higher real yields and rising DXY tighten speculative liquidity.',
        'Risk Appetite: Broad risk-on momentum supports beta expansion.'
      ]},
      { asset: 'ETHUSD (Ethereum)', items: [
        'Macro Liquidity: Higher beta to global liquidity shifts relative to BTC.',
        'Dollar Conditions: Sustained DXY strength historically pressures altcoin liquidity.',
        'Risk Appetite: Sensitive to equity volatility and cross-asset deleveraging.'
      ]}
    ];

    var scGrid = document.getElementById('fw-scenario-cards');
    scGrid.innerHTML = '';
    scenarios.forEach(function (sc) {
      var panel = el('div', 'fw-panel');
      panel.appendChild(el('h3', 'fw-h2', sc.asset));
      sc.items.forEach(function (line) {
        panel.appendChild(el('p', 'fw-body-sm', line));
      });
      panel.appendChild(el('div', 'fw-card-meta', 'Analytical interpretation only — not a guaranteed price prediction or trading signal.'));
      scGrid.appendChild(panel);
    });
  }

  function renderFedMonitor() {
    var tz = resolveTimeZone();
    var grid = document.getElementById('fw-fed-summary-cards');
    grid.innerHTML = '';
    var m = state.macro;
    var rateText = (m.fedRateLower !== null && m.fedRateUpper !== null)
      ? m.fedRateLower.toFixed(2) + '% - ' + m.fedRateUpper.toFixed(2) + '%'
      : 'DATA UNAVAILABLE';

    grid.appendChild(makeCard('Current Policy Target Rate', rateText, m.fedRateLower !== null ? 'User Verified' : 'Enter verified rate from federalreserve.gov', m.fedRateLower === null ? 'fw-warn' : ''));
    grid.appendChild(makeCard('Implied FOMC Probabilities', 'CONNECT DATA SOURCE', 'CME FedWatch requires licensed/CORS feed; never fabricated.', 'fw-warn'));
    grid.appendChild(makeCard('Next FOMC Decision', FOMC_MEETINGS[0].dates, formatDateTz(FOMC_MEETINGS[0].utc, tz) + ' ' + formatTimeTz(FOMC_MEETINGS[0].utc, tz)));

    var tbody = document.getElementById('fw-fomc-tbody');
    tbody.innerHTML = '';
    FOMC_MEETINGS.forEach(function (mt) {
      var tr = el('tr');
      tr.appendChild(el('td', '', mt.dates));
      tr.appendChild(el('td', 'fw-mono', formatDateTz(mt.utc, tz) + ' ' + formatTimeTz(mt.utc, tz)));
      tr.appendChild(el('td', '', mt.sep));
      tr.appendChild(el('td', '', mt.status));
      tr.appendChild(el('td', 'fw-mono', mt.rate));
      var linkTd = el('td');
      var a = el('a', '', 'FOMC Calendar');
      a.href = 'https://www.federalreserve.gov/monetarypolicy/fomccalendars.htm';
      a.target = '_blank';
      a.rel = 'noopener noreferrer';
      linkTd.appendChild(a);
      tr.appendChild(linkTd);
      tbody.appendChild(tr);
    });
  }

  function renderTracker() {
    var total = state.tracker.length;
    var correct = state.tracker.filter(function (r) { return r.isCorrect; }).length;
    var incorrect = total - correct;
    var pct = total > 0 ? ((correct / total) * 100).toFixed(1) + '%' : '--';

    var stats = document.getElementById('fw-tracker-stats');
    stats.innerHTML = '';
    stats.appendChild(makeCard('Total Recorded Events', String(total), 'Saved in LocalStorage'));
    stats.appendChild(makeCard('Correct Directional Forecasts', String(correct), 'Matched actual direction', 'fw-bullish'));
    stats.appendChild(makeCard('Incorrect Directional Forecasts', String(incorrect), 'Diverged from actual direction', 'fw-bearish'));
    stats.appendChild(makeCard('Accuracy Percentage', pct, total > 0 ? 'Historical directional hit rate' : 'Record events to compute'));

    var tbody = document.getElementById('fw-tracker-tbody');
    var empty = document.getElementById('fw-tracker-empty');
    tbody.innerHTML = '';
    if (total === 0) {
      empty.hidden = false;
      return;
    }
    empty.hidden = true;

    state.tracker.forEach(function (rec) {
      var tr = el('tr');
      tr.appendChild(el('td', 'fw-mono', rec.dateUtc));
      tr.appendChild(el('td', 'fw-mono', rec.currency));
      tr.appendChild(el('td', '', rec.eventTitle));
      tr.appendChild(el('td', 'fw-mono', String(rec.forecastValue)));
      tr.appendChild(el('td', 'fw-mono', String(rec.actualValue)));
      tr.appendChild(el('td', 'fw-mono', rec.previousValue === null ? '--' : String(rec.previousValue)));
      tr.appendChild(el('td', rec.isCorrect ? 'fw-bullish' : 'fw-bearish', rec.isCorrect ? 'Correct' : 'Incorrect'));
      var td = el('td');
      var del = el('button', 'fw-btn fw-btn-ghost fw-btn-sm', 'Delete');
      del.type = 'button';
      del.addEventListener('click', function () {
        state.tracker = state.tracker.filter(function (x) { return x.id !== rec.id; });
        saveJson(STORAGE_KEYS.tracker, state.tracker);
        renderTracker();
      });
      td.appendChild(del);
      tr.appendChild(td);
      tbody.appendChild(tr);
    });
  }

  function renderAlerts() {
    var permEl = document.getElementById('fw-notif-perm');
    var statusEl = document.getElementById('fw-notif-status');
    var perm = ('Notification' in window) ? Notification.permission : 'unsupported';
    permEl.textContent = perm;
    statusEl.textContent = state.notif.enabled ? 'Enabled (' + state.notif.leadMinutes + 'm lead)' : 'Disabled';
    document.getElementById('fw-notif-lead').value = String(state.notif.leadMinutes);

    var checks = document.querySelectorAll('.fw-impact-chk');
    checks.forEach(function (chk) {
      chk.checked = state.notif.impacts.indexOf(chk.value) !== -1;
    });

    var queue = document.getElementById('fw-watched-queue');
    queue.innerHTML = '';
    var tz = resolveTimeZone();
    state.events.slice(0, 8).forEach(function (ev) {
      var row = el('div', 'fw-kv-row');
      var label = el('label');
      var cb = document.createElement('input');
      cb.type = 'checkbox';
      cb.checked = state.notif.watchedIds.indexOf(ev.id) !== -1;
      cb.addEventListener('change', function () {
        if (cb.checked) {
          if (state.notif.watchedIds.indexOf(ev.id) === -1) state.notif.watchedIds.push(ev.id);
        } else {
          state.notif.watchedIds = state.notif.watchedIds.filter(function (id) { return id !== ev.id; });
        }
        saveJson(STORAGE_KEYS.notif, state.notif);
      });
      label.appendChild(cb);
      label.appendChild(document.createTextNode(' ' + ev.title));
      row.appendChild(label);
      row.appendChild(el('span', 'fw-mono fw-muted-sm', formatDateTz(ev.timestampUtc, tz) + ' ' + formatTimeTz(ev.timestampUtc, tz)));
      queue.appendChild(row);
    });
  }

  function openEventModal(ev) {
    var dlg = document.getElementById('fw-event-modal');
    document.getElementById('fw-event-modal-title').textContent = ev ? 'Edit Economic Event' : 'Add Economic Event';
    document.getElementById('fw-ev-id').value = ev ? ev.id : '';
    document.getElementById('fw-ev-title').value = ev ? ev.title : '';
    document.getElementById('fw-ev-ccy').value = ev ? ev.currency : 'USD';
    document.getElementById('fw-ev-impact').value = ev ? ev.impact : 'High';
    document.getElementById('fw-ev-cat').value = ev ? ev.category : 'Inflation';
    document.getElementById('fw-ev-dt').value = ev ? ev.timestampUtc.slice(0, 16) : new Date().toISOString().slice(0, 16);
    document.getElementById('fw-ev-forecast').value = ev ? ev.forecast : '';
    document.getElementById('fw-ev-previous').value = ev ? ev.previous : '';
    document.getElementById('fw-ev-actual').value = ev ? ev.actual : '';
    document.getElementById('fw-ev-dir').value = ev ? ev.expectedDirection : 'higher_bullish';
    document.getElementById('fw-ev-notes').value = ev ? ev.notes : '';
    dlg.showModal();
  }

  function probeTreasuryPublicApi() {
    showGlobalStatus('Probing U.S. Treasury Fiscal Data API...');
    fetch(TREASURY_API, { method: 'GET', headers: { Accept: 'application/json' } })
      .then(function (res) {
        if (!res.ok) throw new Error('HTTP ' + res.status);
        return res.json();
      })
      .then(function (json) {
        if (!json || !Array.isArray(json.data) || json.data.length === 0) {
          throw new Error('Unexpected API format');
        }
        var latestDate = sanitizeText(json.data[0].record_date, 20);
        var rates = json.data
          .filter(function (r) { return sanitizeText(r.record_date, 20) === latestDate; })
          .map(function (r) { return { securityType: sanitizeText(r.security_desc, 50), ratePct: Number(r.avg_interest_rate_amt) }; })
          .filter(function (r) { return r.securityType && isFinite(r.ratePct); })
          .slice(0, 4);

        state.macro.treasuryDate = latestDate;
        state.macro.treasuryRates = rates;
        state.macro.treasuryStatus = 'verified';
        state.macro.treasuryError = null;
        state.macro.lastChecked = new Date().toISOString();
        saveJson(STORAGE_KEYS.macro, state.macro);
        renderOverview();
        showGlobalStatus('U.S. Treasury Fiscal Data updated (' + latestDate + ').');
      })
      .catch(function (err) {
        state.macro.treasuryStatus = 'error';
        state.macro.treasuryError = 'Unavailable (' + sanitizeText(err.message || 'Network/CORS', 80) + ')';
        state.macro.lastChecked = new Date().toISOString();
        saveJson(STORAGE_KEYS.macro, state.macro);
        renderOverview();
        showGlobalStatus('Public feed unavailable; unverified values remain DATA UNAVAILABLE.');
      });
  }

  function checkNotificationsAndTick() {
    var tz = resolveTimeZone();
    var clockEl = document.getElementById('fw-live-clock');
    if (clockEl) {
      clockEl.textContent = formatDateTz(new Date().toISOString(), tz) + ' ' + formatTimeTz(new Date().toISOString(), tz) + ' (' + tz + ')';
    }
    var cdNodes = document.querySelectorAll('[data-countdown-iso]');
    cdNodes.forEach(function (node) {
      node.textContent = formatCountdown(node.getAttribute('data-countdown-iso'));
    });

    if (state.notif.enabled && 'Notification' in window && Notification.permission === 'granted') {
      var leadMs = state.notif.leadMinutes * 60000;
      var nowMs = Date.now();
      state.events.forEach(function (ev) {
        if (ev.completed) return;
        var diff = new Date(ev.timestampUtc).getTime() - nowMs;
        var watched = state.notif.watchedIds.indexOf(ev.id) !== -1;
        var impactMatch = state.notif.impacts.indexOf(ev.impact) !== -1;
        if ((watched || impactMatch) && diff > 0 && diff <= leadMs) {
          var fireKey = ev.id + '::' + state.notif.leadMinutes;
          if (state.notif.firedKeys.indexOf(fireKey) === -1) {
            state.notif.firedKeys.push(fireKey);
            saveJson(STORAGE_KEYS.notif, state.notif);
            new Notification('FedWatch Intelligence Alert', {
              body: ev.currency + ' ' + ev.impact + ': ' + ev.title + ' in ' + Math.ceil(diff / 60000) + 'm'
            });
          }
        }
      });
    }
  }

  function switchView(viewName) {
    state.view = viewName;
    document.querySelectorAll('.fw-view').forEach(function (v) {
      v.classList.toggle('is-active', v.getAttribute('data-section') === viewName);
    });
    document.querySelectorAll('[data-view]').forEach(function (btn) {
      btn.classList.toggle('is-active', btn.getAttribute('data-view') === viewName);
    });
    document.getElementById('fw-sidebar').classList.remove('is-open');
  }

  function renderAll() {
    renderOverview();
    renderCalendar();
    runCalculator();
    renderFedMonitor();
    renderTracker();
    renderAlerts();
  }

  function init() {
    document.querySelectorAll('[data-view]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        switchView(btn.getAttribute('data-view'));
      });
    });

    document.getElementById('fw-mobile-nav-btn').addEventListener('click', function () {
      document.getElementById('fw-sidebar').classList.toggle('is-open');
    });

    var tzSelect = document.getElementById('fw-tz-select');
    tzSelect.value = state.tz;
    tzSelect.addEventListener('change', function () {
      state.tz = tzSelect.value;
      localStorage.setItem(STORAGE_KEYS.tz, state.tz);
      renderAll();
      checkNotificationsAndTick();
    });

    document.getElementById('fw-refresh-btn').addEventListener('click', probeTreasuryPublicApi);

    document.querySelectorAll('[data-range]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        state.range = btn.getAttribute('data-range');
        document.querySelectorAll('[data-range]').forEach(function (b) { b.classList.remove('is-active'); });
        btn.classList.add('is-active');
        renderCalendar();
      });
    });

    document.getElementById('fw-cal-search').addEventListener('input', function (e) { state.search = e.target.value; renderCalendar(); });
    document.getElementById('fw-cal-ccy').addEventListener('change', function (e) { state.currency = e.target.value; renderCalendar(); });
    document.getElementById('fw-cal-impact').addEventListener('change', function (e) { state.impact = e.target.value; renderCalendar(); });
    document.getElementById('fw-cal-cat').addEventListener('change', function (e) { state.category = e.target.value; renderCalendar(); });
    document.getElementById('fw-cal-sort').addEventListener('change', function (e) { state.sort = e.target.value; renderCalendar(); });

    document.getElementById('fw-open-add-event').addEventListener('click', function () { openEventModal(null); });
    document.getElementById('fw-event-close').addEventListener('click', function () { document.getElementById('fw-event-modal').close(); });
    document.getElementById('fw-ev-cancel').addEventListener('click', function () { document.getElementById('fw-event-modal').close(); });
    document.getElementById('fw-event-form').addEventListener('submit', function (e) {
      e.preventDefault();
      var id = document.getElementById('fw-ev-id').value;
      var payload = {
        id: id || 'usr-' + Date.now(),
        title: sanitizeText(document.getElementById('fw-ev-title').value, 160),
        currency: sanitizeText(document.getElementById('fw-ev-ccy').value, 6).toUpperCase() || 'USD',
        impact: document.getElementById('fw-ev-impact').value,
        category: document.getElementById('fw-ev-cat').value,
        timestampUtc: new Date(document.getElementById('fw-ev-dt').value + ':00Z').toISOString(),
        forecast: sanitizeText(document.getElementById('fw-ev-forecast').value, 32),
        previous: sanitizeText(document.getElementById('fw-ev-previous').value, 32),
        actual: sanitizeText(document.getElementById('fw-ev-actual').value, 32),
        expectedDirection: document.getElementById('fw-ev-dir').value,
        source: 'Manual User Entry',
        completed: sanitizeText(document.getElementById('fw-ev-actual').value, 32) !== '',
        notes: sanitizeText(document.getElementById('fw-ev-notes').value, 300)
      };
      if (id) {
        state.events = state.events.map(function (item) { return item.id === id ? payload : item; });
      } else {
        state.events.push(payload);
      }
      saveJson(STORAGE_KEYS.events, state.events);
      document.getElementById('fw-event-modal').close();
      renderAll();
    });

    function openVerifyModal() {
      document.getElementById('fw-verify-modal').showModal();
    }
    document.getElementById('fw-open-verify-modal').addEventListener('click', openVerifyModal);
    document.getElementById('fw-fed-verify-btn').addEventListener('click', openVerifyModal);
    document.getElementById('fw-verify-close').addEventListener('click', function () { document.getElementById('fw-verify-modal').close(); });
    document.getElementById('fw-vf-clear').addEventListener('click', function () {
      state.macro.fedRateLower = null;
      state.macro.fedRateUpper = null;
      state.macro.fedOutlook = null;
      state.macro.usdOutlook = null;
      state.macro.riskSentiment = null;
      saveJson(STORAGE_KEYS.macro, state.macro);
      document.getElementById('fw-verify-modal').close();
      renderAll();
    });
    document.getElementById('fw-verify-form').addEventListener('submit', function (e) {
      e.preventDefault();
      var low = document.getElementById('fw-vf-lower').value;
      var high = document.getElementById('fw-vf-upper').value;
      state.macro.fedRateLower = low !== '' ? Number(low) : null;
      state.macro.fedRateUpper = high !== '' ? Number(high) : null;
      state.macro.fedOutlook = sanitizeText(document.getElementById('fw-vf-fed-outlook').value, 80) || null;
      state.macro.usdOutlook = sanitizeText(document.getElementById('fw-vf-usd-outlook').value, 80) || null;
      state.macro.riskSentiment = sanitizeText(document.getElementById('fw-vf-risk').value, 80) || null;
      saveJson(STORAGE_KEYS.macro, state.macro);
      document.getElementById('fw-verify-modal').close();
      renderAll();
    });

    document.getElementById('fw-open-import-modal').addEventListener('click', function () {
      document.getElementById('fw-import-error').textContent = '';
      document.getElementById('fw-import-modal').showModal();
    });
    document.getElementById('fw-import-close').addEventListener('click', function () { document.getElementById('fw-import-modal').close(); });
    document.getElementById('fw-import-cancel').addEventListener('click', function () { document.getElementById('fw-import-modal').close(); });
    document.getElementById('fw-import-form').addEventListener('submit', function (e) {
      e.preventDefault();
      var errEl = document.getElementById('fw-import-error');
      try {
        var parsed = JSON.parse(document.getElementById('fw-import-json-text').value);
        if (!Array.isArray(parsed)) throw new Error('JSON must be an array of event objects.');
        var added = 0;
        parsed.forEach(function (row, idx) {
          if (!row || !row.title || !row.timestampUtc || isNaN(new Date(row.timestampUtc).getTime())) return;
          var iso = new Date(row.timestampUtc).toISOString();
          var dup = state.events.some(function (ex) {
            return ex.title.toLowerCase() === String(row.title).trim().toLowerCase() && ex.timestampUtc.slice(0, 16) === iso.slice(0, 16);
          });
          if (dup) return;
          state.events.push({
            id: 'imp-' + Date.now() + '-' + idx,
            title: sanitizeText(row.title, 160),
            currency: sanitizeText(row.currency || 'USD', 6).toUpperCase(),
            impact: ['High', 'Medium', 'Low'].indexOf(row.impact) !== -1 ? row.impact : 'Medium',
            category: sanitizeText(row.category || 'Other', 32),
            timestampUtc: iso,
            forecast: sanitizeText(row.forecast || '', 32),
            previous: sanitizeText(row.previous || '', 32),
            actual: sanitizeText(row.actual || '', 32),
            expectedDirection: 'higher_bullish',
            source: 'Manual JSON Import',
            completed: Boolean(row.actual),
            notes: sanitizeText(row.notes || '', 300)
          });
          added += 1;
        });
        saveJson(STORAGE_KEYS.events, state.events);
        document.getElementById('fw-import-modal').close();
        renderAll();
        showGlobalStatus('Imported ' + added + ' event(s) with duplicate protection.');
      } catch (err) {
        errEl.textContent = err.message || 'Invalid JSON';
      }
    });

    document.getElementById('fw-calc-run').addEventListener('click', runCalculator);
    document.getElementById('fw-calc-clear').addEventListener('click', function () {
      document.getElementById('fw-calc-actual').value = '';
      document.getElementById('fw-calc-forecast').value = '';
      document.getElementById('fw-calc-prev').value = '';
      runCalculator();
    });

    document.getElementById('fw-tr-add-btn').addEventListener('click', function () {
      var title = sanitizeText(document.getElementById('fw-tr-title').value, 120);
      var ccy = sanitizeText(document.getElementById('fw-tr-ccy').value, 6).toUpperCase() || 'USD';
      var dateUtc = document.getElementById('fw-tr-date').value || new Date().toISOString().slice(0, 10);
      var fct = Number(document.getElementById('fw-tr-forecast').value);
      var act = Number(document.getElementById('fw-tr-actual').value);
      var prevRaw = document.getElementById('fw-tr-prev').value;
      var prev = prevRaw !== '' ? Number(prevRaw) : null;
      if (!title || !isFinite(fct) || !isFinite(act)) {
        showGlobalStatus('Enter valid Event Title, Forecast, and Actual numeric values.');
        return;
      }
      var isCorrect = prev !== null ? ((fct > prev && act > prev) || (fct < prev && act < prev) || (fct === prev && act === prev)) : Math.abs(act - fct) <= 0.1;
      state.tracker.unshift({
        id: 'tr-' + Date.now(),
        eventTitle: title,
        currency: ccy,
        dateUtc: dateUtc,
        forecastValue: fct,
        actualValue: act,
        previousValue: prev,
        isCorrect: isCorrect
      });
      saveJson(STORAGE_KEYS.tracker, state.tracker);
      renderTracker();
    });

    document.getElementById('fw-tracker-export-csv').addEventListener('click', function () {
      var lines = ['id,eventTitle,currency,dateUtc,forecastValue,actualValue,previousValue,isCorrect'];
      state.tracker.forEach(function (r) {
        lines.push([r.id, '"' + r.eventTitle.replace(/"/g, '""') + '"', r.currency, r.dateUtc, r.forecastValue, r.actualValue, r.previousValue === null ? '' : r.previousValue, r.isCorrect].join(','));
      });
      var blob = new Blob([lines.join('\\n')], { type: 'text/csv;charset=utf-8;' });
      var url = URL.createObjectURL(blob);
      var a = document.createElement('a');
      a.href = url;
      a.download = 'fedwatch-forecast-accuracy.csv';
      a.click();
      URL.revokeObjectURL(url);
    });

    document.getElementById('fw-tracker-import-csv').addEventListener('change', function (e) {
      var file = e.target.files[0];
      if (!file) return;
      var reader = new FileReader();
      reader.onload = function () {
        var text = String(reader.result || '');
        var rows = text.split(/\\r?\\n/).filter(Boolean);
        var added = 0;
        for (var i = 1; i < rows.length; i++) {
          var cols = rows[i].split(',');
          if (cols.length >= 6) {
            var fct = Number(cols[4]);
            var act = Number(cols[5]);
            if (isFinite(fct) && isFinite(act)) {
              state.tracker.push({
                id: sanitizeText(cols[0], 40) || ('csv-' + Date.now() + '-' + i),
                eventTitle: sanitizeText(cols[1].replace(/^"|"$/g, ''), 120),
                currency: sanitizeText(cols[2], 6) || 'USD',
                dateUtc: sanitizeText(cols[3], 20) || new Date().toISOString().slice(0, 10),
                forecastValue: fct,
                actualValue: act,
                previousValue: cols[6] ? Number(cols[6]) : null,
                isCorrect: cols[7] ? cols[7].trim() === 'true' : Math.abs(act - fct) <= 0.1
              });
              added += 1;
            }
          }
        }
        saveJson(STORAGE_KEYS.tracker, state.tracker);
        renderTracker();
        showGlobalStatus('Imported ' + added + ' CSV record(s).');
      };
      reader.readAsText(file);
    });

    document.getElementById('fw-notif-enable-btn').addEventListener('click', function () {
      if (!('Notification' in window)) {
        showGlobalStatus('Web Notifications API is not supported in this browser.');
        return;
      }
      Notification.requestPermission().then(function (perm) {
        if (perm === 'granted') {
          state.notif.enabled = true;
          state.notif.leadMinutes = Number(document.getElementById('fw-notif-lead').value) || 15;
          var impacts = [];
          document.querySelectorAll('.fw-impact-chk').forEach(function (chk) { if (chk.checked) impacts.push(chk.value); });
          state.notif.impacts = impacts;
          saveJson(STORAGE_KEYS.notif, state.notif);
          showGlobalStatus('Browser alerts enabled. Keep this tab open for countdown triggers.');
        } else {
          showGlobalStatus('Notification permission is ' + perm + '.');
        }
        renderAlerts();
      });
    });

    document.getElementById('fw-notif-disable-btn').addEventListener('click', function () {
      state.notif.enabled = false;
      saveJson(STORAGE_KEYS.notif, state.notif);
      renderAlerts();
    });

    document.getElementById('fw-notif-test-btn').addEventListener('click', function () {
      if ('Notification' in window && Notification.permission === 'granted') {
        new Notification('FedWatch Intelligence Test Alert', { body: 'Browser alert system is active while this tab remains open.' });
      } else {
        showGlobalStatus('Grant notification permission first using Enable Notifications.');
      }
    });

    renderAll();
    checkNotificationsAndTick();
    window.setInterval(checkNotificationsAndTick, 1000);
    probeTreasuryPublicApi();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();`;
}

export function generateBloggerXmlTheme(): string {
  const css = generateBloggerSkinCss();
  const js = generateBloggerVanillaJs();
  const bloggerSectionMarkup = `<b:section class='fw-blog-section' id='main' maxwidgets='3' showaddelement='yes'>
            <b:widget id='Blog1' locked='false' title='Blog Posts' type='Blog' version='2' visible='true'>
              <b:includable id='main' var='top'>
                <b:if cond='data:posts.empty'>
                  <div class='fw-empty'>No research posts published yet. Publish posts in Blogger Dashboard to display macro briefs here.</div>
                <b:else/>
                  <b:loop values='data:posts' var='post'>
                    <article class='fw-card' style='margin-bottom:12px;'>
                      <h3 class='fw-h2'><a expr:href='data:post.url'><data:post.title/></a></h3>
                      <div class='fw-muted-sm'><data:post.dateHeader/></div>
                      <div class='fw-body-sm' style='margin-top:8px;'><data:post.snippet/></div>
                    </article>
                  </b:loop>
                </b:if>
              </b:includable>
            </b:widget>
          </b:section>`;

  const body = generateBloggerBodyMarkup().replace('<slot-blogger-main/>', bloggerSectionMarkup);

  return `<?xml version="1.0" encoding="UTF-8" ?>
<!DOCTYPE html>
<html b:css='false' b:defaultwidgetversion='2' b:layoutsVersion='3' b:responsive='true' expr:dir='data:blog.languageDirection' lang='en' xmlns='http://www.w3.org/1999/xhtml' xmlns:b='http://www.google.com/2005/gml/b' xmlns:data='http://www.google.com/2005/gml/data' xmlns:expr='http://www.google.com/2005/gml/expr'>
<head>
  <meta charset='UTF-8'/>
  <meta content='width=device-width, initial-scale=1.0' name='viewport'/>
  <title><data:blog.pageTitle/></title>
  <meta content='FedWatch Intelligence — Institutional Economic Intelligence terminal for Blogger.com' name='description'/>
  <link href='https://fonts.googleapis.com' rel='preconnect'/>
  <link crossorigin='anonymous' href='https://fonts.gstatic.com' rel='preconnect'/>
  <link href='https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&amp;family=JetBrains+Mono:wght@400;500;600&amp;family=Plus+Jakarta+Sans:wght@600;700&amp;display=swap' rel='stylesheet'/>
  <b:skin><![CDATA[
${css}
  ]]></b:skin>
</head>
<body>
${body}
<b:section class='fw-hidden-layout' id='sidebar-widgets' showaddelement='yes'/>
<script type='text/javascript'>
//<![CDATA[
${js}
//]]>
</script>
</body>
</html>
`;
}

export function generateBloggerHtmlPreviewDoc(): string {
  const css = generateBloggerSkinCss();
  const js = generateBloggerVanillaJs();
  const body = generateBloggerBodyMarkup().replace(
    '<slot-blogger-main/>',
    `<div class='fw-empty'>Blogger <code>Blog1</code> widget slot: when uploaded to Blogger.com, your published blog posts render automatically inside this container.</div>`
  );
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
<title>FedWatch Intelligence — Blogger Theme Live Preview</title>
<style>
${css}
</style>
</head>
<body>
${body}
<script>
${js}
</script>
</body>
</html>`;
}
