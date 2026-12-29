#!/usr/bin/env node

/**
 * Script to refresh plugins.json from the XrmToolBox Web API
 * Source: https://www.xrmtoolbox.com/_api/mctools_plugins
 *
 * This script fetches the latest plugin data and updates src/data/plugins.json
 *
 * Features:
 * - Handles Web API pagination automatically (fetches all pages via @odata.nextLink)
 * - Validates response structure
 * - Provides detailed progress reporting
 * - Displays statistics about fetched plugins
 * - Refuses to overwrite data when the plugin count drops by more than 20% (override with --force)
 */

import fs from 'fs';
import path from 'path';
import https from 'https';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const WEBAPI_URL = 'https://www.xrmtoolbox.com/_api/mctools_plugins';
const OUTPUT_PATH = path.join(__dirname, '..', 'src', 'data', 'plugins.json');
const PUBLIC_STATUSCODE = 180000000;
const MAX_ATTEMPTS = 4;
// Abort when the new public plugin count falls below this share of the existing count
const MIN_COUNT_RATIO = 0.8;
const TRANSIENT_ERRORS = new Set([
  'ETIMEDOUT', 'ENETUNREACH', 'ECONNRESET', 'ECONNREFUSED',
  'EHOSTUNREACH', 'EAI_AGAIN'
]);

function isRetryable(error) {
  return TRANSIENT_ERRORS.has(error.code) ||
    error.statusCode === 429 ||
    (error.statusCode >= 500 && error.statusCode < 600) ||
    (error instanceof AggregateError && error.errors.some(isRetryable));
}

function isPublicPlugin(plugin) {
  if (!plugin) return false;

  const statusCode = Number(plugin.statuscode ?? plugin.statuscodeValue ?? 0);
  const stateCode = Number(plugin.statecode ?? 0);
  const validated = plugin.mctools_validated;

  return statusCode === PUBLIC_STATUSCODE && stateCode === 0 && validated !== false;
}

function readExistingCount() {
  try {
    const existing = JSON.parse(fs.readFileSync(OUTPUT_PATH, 'utf8'));
    return Array.isArray(existing.value) ? existing.value.length : 0;
  } catch {
    return 0;
  }
}

/**
 * Fetch data from URL using native https module
 */
function fetchAttempt(url, timeoutMs) {
  return new Promise((resolve, reject) => {
    let settled = false;
    let timer;
    const finish = (error, data) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      if (error) reject(error);
      else resolve(data);
    };
    const options = {
      headers: {
        'Accept': 'application/json',
        'User-Agent': 'XrmToolBox-Plugin-Catalog-Refresh/1.0'
      }
    };

    const request = https.get(url, options, (res) => {
      let data = '';
      res.on('error', (error) => finish(error));
      res.on('aborted', () => {
        finish(Object.assign(new Error('Response aborted'), { code: 'ECONNRESET' }));
      });

      // Check for successful response
      if (res.statusCode !== 200) {
        finish(Object.assign(new Error(`HTTP ${res.statusCode}: ${res.statusMessage}`), {
          statusCode: res.statusCode
        }));
        res.destroy();
        return;
      }

      res.on('data', (chunk) => {
        data += chunk;
      });

      res.on('end', () => {
        try {
          finish(null, JSON.parse(data));
        } catch (error) {
          finish(new Error(`Failed to parse JSON: ${error.message}`));
        }
      });
    });
    request.on('error', (error) => finish(error));
    // A wall-clock deadline also bounds DNS, connection setup, and slow response bodies.
    timer = setTimeout(() => {
      const error = Object.assign(new Error(`Request timed out after ${timeoutMs}ms`), {
        code: 'ETIMEDOUT'
      });
      finish(error);
      request.destroy(error);
    }, timeoutMs);
  });
}

export async function fetchData(url, { timeoutMs = 30000, retryDelayMs = 1000 } = {}) {
  for (let attempt = 1; attempt <= MAX_ATTEMPTS; attempt++) {
    console.log(`   Request attempt ${attempt}/${MAX_ATTEMPTS}: ${url}`);
    try {
      return await fetchAttempt(url, timeoutMs);
    } catch (error) {
      const details = `${error.code || error.statusCode || 'Error'}: ${error.message || 'Request failed'}`;
      if (attempt === MAX_ATTEMPTS || !isRetryable(error)) {
        console.error(`   Request failed after ${attempt} attempt(s): ${details}`);
        throw error;
      }
      const backoff = retryDelayMs * 2 ** (attempt - 1);
      const delay = Math.floor(backoff + Math.random() * backoff);
      console.warn(`   Attempt ${attempt}/${MAX_ATTEMPTS} failed (${details}); retrying in ${delay}ms`);
      await new Promise(resolve => setTimeout(resolve, delay));
    }
  }
}

/**
 * Fetch all pages from Web API endpoint with pagination support
 */
async function fetchAllPages(startUrl) {
  let allPlugins = [];
  let currentUrl = startUrl;
  let pageNumber = 1;

  while (currentUrl) {
    console.log(`   Fetching page ${pageNumber}...`);
    const data = await fetchData(currentUrl);

    // Validate the response structure
    if (!data || !data.value || !Array.isArray(data.value)) {
      throw new Error('Invalid response structure: expected Web API format with value array');
    }

    // Add plugins from this page
    allPlugins = allPlugins.concat(data.value);
    console.log(`   ✓ Page ${pageNumber}: ${data.value.length} plugins (total so far: ${allPlugins.length})`);

    // Check for next page link (Web API pagination uses @odata.nextLink)
    currentUrl = data['@odata.nextLink'] || null;
    pageNumber++;

    // Safety check to prevent infinite loops
    if (pageNumber > 100) {
      throw new Error('Exceeded maximum page limit (100). Possible infinite loop detected.');
    }
  }

  // Return complete dataset with page count
  return {
    value: allPlugins,
    _pageCount: pageNumber - 1  // Not part of the saved data, just for reporting
  };
}

/**
 * Main function to refresh plugin data
 */
export async function refreshPlugins({ force = false } = {}) {
  console.log('🔄 Fetching plugin data from XrmToolBox Web API...');
  console.log(`   Source: ${WEBAPI_URL}`);
  console.log('');

  try {
    // Fetch all pages from Web API endpoint
    const result = await fetchAllPages(WEBAPI_URL);
    const publicPlugins = result.value.filter(isPublicPlugin);
    const filteredOutCount = result.value.length - publicPlugins.length;

    const pluginCount = publicPlugins.length;
    const pageCount = result._pageCount;
    console.log('');
    console.log(`✅ Successfully fetched ${result.value.length} plugins from ${pageCount} page(s)`);
    console.log(`🔎 Filtered out ${filteredOutCount} rejected/inactive entries; kept ${pluginCount} public validated plugins (statuscode ${PUBLIC_STATUSCODE})`);

    const existingCount = readExistingCount();
    if (!force && existingCount > 0 && pluginCount < existingCount * MIN_COUNT_RATIO) {
      throw new Error(
        `Plugin count dropped from ${existingCount} to ${pluginCount} (more than ${Math.round((1 - MIN_COUNT_RATIO) * 100)}%); ` +
        'refusing to overwrite existing data. Re-run with --force if this is expected.'
      );
    }

    // Ensure output directory exists
    const outputDir = path.dirname(OUTPUT_PATH);
    if (!fs.existsSync(outputDir)) {
      fs.mkdirSync(outputDir, { recursive: true });
    }

    // Prepare data for saving (remove the _pageCount metadata)
    const data = {
      value: publicPlugins
    };

    // Write the data to file with proper formatting
    fs.writeFileSync(OUTPUT_PATH, JSON.stringify(data, null, 2), 'utf8');
    console.log(`💾 Saved to: ${OUTPUT_PATH}`);

    // Display some stats
    const stats = {
      total: pluginCount,
      openSource: data.value.filter(p => p.mctools_isopensource).length,
      withRating: data.value.filter(p => parseFloat(p.mctools_averagefeedbackratingallversions || '0') > 0).length
    };

    console.log('\n📊 Statistics:');
    console.log(`   Total plugins: ${stats.total}`);
    console.log(`   Open source: ${stats.openSource}`);
    console.log(`   With ratings: ${stats.withRating}`);

    console.log('\n✨ Plugin data refresh completed successfully!');
    return true;

  } catch (error) {
    console.error('❌ Error refreshing plugin data:', error.message);
    console.error('\nDetails:', error);
    process.exitCode = 1;
    return false;
  }
}

// Run the refresh
if (process.argv[1] && path.resolve(process.argv[1]) === __filename) {
  refreshPlugins({ force: process.argv.includes('--force') });
}
