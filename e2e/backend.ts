import { existsSync, readFileSync } from 'fs';
import { extname, join } from 'path';
import type { Page, Request, Route } from '@playwright/test';

const APP_HOST = 'kinly.test';
const API_HOST = 'fake.supabase.test';
const BUILD = join(__dirname, '../node_modules/.cache/kinly-e2e');

export const ME = '11111111-1111-4111-8111-111111111111';
export const RAVI = '22222222-2222-4222-8222-222222222222';
export const PHONE = '+911234567890';

export type Row = Record<string, unknown>;
type Tables = Record<string, Row[]>;
type Failure = 'offline' | { status: number; body: Row };

const TYPES: Record<string, string> = {
  '.html': 'text/html',
  '.js': 'text/javascript',
  '.css': 'text/css',
  '.ttf': 'font/ttf',
  '.png': 'image/png',
  '.ico': 'image/x-icon',
  '.json': 'application/json',
};
const PIXEL = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==',
  'base64'
);

export function petRow(overrides: Row = {}): Row {
  return {
    id: 'pet-ravi',
    owner_id: RAVI,
    pet_name: 'Simba',
    species: 'dog',
    breed: 'Beagle',
    gender: 'male',
    date_of_birth: '2021-01-15',
    photos: [],
    description: 'Calm and friendly',
    pedigree_certified: false,
    registration_number: null,
    vaccination_up_to_date: true,
    last_vet_checkup: '2026-11-01',
    hip_score: null,
    certificate_url: null,
    certificate_shared: false,
    weight_kg: 12,
    coat_color: 'Brown',
    litter_ref: null,
    owner_attests_breeding_ready: true,
    breeding_status: 'available',
    stud_fee_type: 'negotiable',
    stud_fee: null,
    location: null,
    lat: 18.52,
    lng: 73.85,
    city: 'Pune',
    verified: false,
    approved: true,
    hidden: false,
    status: 'active',
    created_at: '2026-10-28T10:00:00Z',
    updated_at: '2026-10-28T10:00:00Z',
    ...overrides,
  };
}

export function requestRow(overrides: Row = {}): Row {
  return {
    id: 'req-1',
    sender_id: RAVI,
    sender_pet_id: 'pet-ravi',
    recipient_id: ME,
    pet_id: 'pet-bella',
    message: 'Hello, shall we meet?',
    proposed_date: null,
    status: 'new',
    relative_warning: false,
    created_at: '2026-12-01T10:00:00Z',
    responded_at: null,
    completed_at: null,
    ...overrides,
  };
}

function profileRows(id: string, name: string): { profile: Row; secret: Row } {
  return {
    profile: {
      id,
      name,
      city: 'Pune',
      neighborhood: 'Kothrud',
      bio: '',
      rating_avg: 4.5,
      rating_count: 2,
      verified_owner: false,
    },
    secret: {
      id,
      phone: '+919876543210',
      address_line: '',
      state: '',
      pincode: '',
      lat: null,
      lng: null,
      match_alerts: true,
      push_token: null,
    },
  };
}

export function seed(): Tables {
  const me = profileRows(ME, 'Asha Rao');
  const ravi = profileRows(RAVI, 'Ravi Kumar');
  return {
    profiles: [me.profile, ravi.profile],
    profile_private: [me.secret, ravi.secret],
    pets: [
      petRow({ id: 'pet-bella', owner_id: ME, pet_name: 'Bella', gender: 'female' }),
      petRow(),
    ],
    pet_addresses: [
      { pet_id: 'pet-bella', address_line: '12 MG Road', state: 'Maharashtra', pincode: '411001' },
    ],
    match_requests: [],
    favorites: [],
    ratings: [],
    reports: [],
  };
}

/** A tiny in-memory Supabase. Any request to a host it doesn't know is refused and recorded. */
export class Backend {
  tables = seed();
  userId = ME;
  /** Every API call as `METHOD table`, e.g. `POST pets`. */
  log: { name: string; body: unknown }[] = [];
  unexpected: string[] = [];
  private failures: { pattern: RegExp; failure: Failure; times: number }[] = [];
  private nextId = 1;
  delayMs = 0;

  fail(pattern: RegExp, failure: Failure, times = Infinity) {
    this.failures.push({ pattern, failure, times });
  }
  recover() {
    this.failures = [];
  }
  calls(name: string) {
    return this.log.filter((entry) => entry.name === name);
  }

  async install(page: Page) {
    await page.route('**/*', (route) => this.handle(route));
  }

  private async handle(route: Route) {
    const request = route.request();
    const url = new URL(request.url());
    if (url.protocol === 'data:' || url.protocol === 'blob:') return route.continue();
    if (url.hostname === APP_HOST) return this.serveFile(route, url);
    const headers = {
      'access-control-allow-origin': '*',
      'access-control-allow-headers': '*',
      'access-control-allow-methods': '*',
    };
    if (request.method() === 'OPTIONS') return route.fulfill({ status: 204, headers });
    if (url.hostname === 'images.test') {
      return route.fulfill({ headers, contentType: 'image/png', body: PIXEL });
    }
    if (url.hostname === 'fake.geocoder.test') {
      return route.fulfill({ headers, json: [{ lat: '18.5', lon: '73.8' }] });
    }
    if (url.hostname === 'api.cloudinary.com') {
      return route.fulfill({ headers, json: { secure_url: 'https://images.test/new.png' } });
    }
    if (url.hostname !== API_HOST) {
      this.unexpected.push(request.url());
      return route.abort();
    }

    const name = `${request.method()} ${url.pathname.replace(/^\/(rest|auth|functions|storage)\/v1\//, '')}`;
    this.log.push({ name, body: readBody(request) });
    if (this.delayMs) await new Promise((resolve) => setTimeout(resolve, this.delayMs));
    const planned = this.failures.find((entry) => entry.times > 0 && entry.pattern.test(name));
    if (planned) {
      planned.times -= 1;
      if (planned.failure === 'offline') return route.abort('internetdisconnected');
      const { status, body } = planned.failure;
      return route.fulfill({ status, headers, json: body });
    }
    const { status, json } = this.answer(request, url, name);
    return route.fulfill({ status, headers, json });
  }

  private serveFile(route: Route, url: URL) {
    if (url.pathname === '/blank-page') {
      return route.fulfill({ contentType: 'text/html', body: '<title>blank</title>' });
    }
    const file = join(BUILD, decodeURIComponent(url.pathname));
    const found = extname(file) && existsSync(file);
    const path = found ? file : join(BUILD, 'index.html');
    return route.fulfill({
      contentType: TYPES[extname(path)] ?? 'application/octet-stream',
      body: readFileSync(path),
    });
  }

  private answer(request: Request, url: URL, name: string): { status: number; json?: unknown } {
    const body = readBody(request) as Row;
    if (name === 'POST rpc/nearby_pets') return { status: 200, json: this.nearby(body) };
    if (name === 'POST rpc/pet_documents') {
      const ids = body.p_pet_ids as unknown[];
      const visible = this.tables.pets.filter(
        (pet) => ids.includes(pet.id) && (pet.owner_id === this.userId || pet.certificate_shared)
      );
      return { status: 200, json: visible.map((pet) => ({ ...pet, pet_id: pet.id })) };
    }
    if (name === 'POST rpc/set_match_request_status') {
      const row = this.tables.match_requests.find((entry) => entry.id === body.p_id);
      if (row) row.status = body.p_status;
      return { status: 200, json: row };
    }
    if (name === 'POST rpc/get_match_contact') {
      return { status: 200, json: [{ contact_name: 'Ravi Kumar', contact_phone: PHONE }] };
    }
    if (name === 'POST cloudinary-sign') {
      return {
        status: 200,
        json: { cloudName: 'c', apiKey: 'k', timestamp: 1, folder: 'f', signature: 's' },
      };
    }
    if (name.startsWith('POST object/sign/')) {
      return { status: 200, json: { signedURL: '/object/sign/x?token=1' } };
    }
    if (!url.pathname.startsWith('/rest/v1/')) return { status: 200, json: {} };
    return this.table(request, url, body);
  }

  private nearby(args: Row): Row[] {
    const mine = this.tables.pets.find((pet) => pet.id === args.p_my_pet_id);
    const offset = Number(args.p_offset);
    const isSaved = (pet: Row) => this.tables.favorites.some((entry) => entry.pet_id === pet.id);
    const found = this.tables.pets
      .filter(
        (pet) =>
          pet.owner_id !== this.userId &&
          pet.species === mine?.species &&
          pet.gender !== mine?.gender &&
          pet.breeding_status === 'available' &&
          (!args.p_vaccinated_only || pet.vaccination_up_to_date) &&
          (!args.p_verified_only || pet.verified) &&
          (!args.p_pedigree_only || pet.pedigree_certified) &&
          (!args.p_same_breed_only || pet.breed === mine?.breed) &&
          (!args.p_stud_fee_type || pet.stud_fee_type === args.p_stud_fee_type) &&
          (!args.p_saved_only || isSaved(pet)) &&
          String(pet.breed)
            .toLowerCase()
            .includes(String(args.p_breed ?? '').toLowerCase())
      )
      .map((pet, index) => ({ id: pet.id, distance_m: 500 + index * 100 }));
    return found
      .slice(offset, offset + Number(args.p_limit))
      .map((pet) => ({ ...pet, total_count: found.length }));
  }

  private table(request: Request, url: URL, body: Row): { status: number; json?: unknown } {
    const table = url.pathname.split('/').pop() ?? '';
    const rows = (this.tables[table] ??= []);
    const matches = (row: Row) =>
      [...url.searchParams].every(([column, filter]) => {
        if (!(column in row)) return true;
        const value = String(row[column]);
        if (filter.startsWith('eq.')) return value === filter.slice(3);
        if (filter.startsWith('neq.')) return value !== filter.slice(4);
        if (filter.startsWith('in.(')) {
          return filter.slice(4, -1).replaceAll('"', '').split(',').includes(value);
        }
        return true;
      });

    const columns = url.searchParams.get('select') ?? '';
    if (table === 'pets' && /\*|certificate_url|registration_number/.test(columns)) {
      return { status: 403, json: { code: '42501', message: 'permission denied for table pets' } };
    }

    let result: Row[] = [];
    const method = request.method();
    if (method === 'GET') result = rows.filter(matches);
    if (method === 'POST') {
      const row = this.withDefaults(table, body);
      const existing = rows.find((entry) => 'pet_id' in row && entry.pet_id === row.pet_id);
      if (table === 'pet_addresses' && existing) Object.assign(existing, row);
      else rows.push(row);
      result = [row];
    }
    if (method === 'PATCH') {
      result = rows.filter(matches);
      result.forEach((row) => Object.assign(row, body));
    }
    if (method === 'DELETE') {
      result = rows.filter(matches);
      this.tables[table] = rows.filter((row) => !matches(row));
    }
    if (!request.headers().accept?.includes('pgrst.object')) return { status: 200, json: result };
    if (result.length === 1) return { status: 200, json: result[0] };
    return { status: 406, json: { code: 'PGRST116', message: 'no rows', details: '', hint: null } };
  }

  private withDefaults(table: string, body: Row): Row {
    const id = `new-${this.nextId++}`;
    if (table === 'pets') return petRow({ id, owner_id: this.userId, verified: false, ...body });
    if (table === 'match_requests') {
      return requestRow({ id, sender_id: this.userId, recipient_id: RAVI, ...body });
    }
    if (table === 'ratings') {
      return { id, rated_by: this.userId, rated_user: RAVI, created_at: '2026-12-01', ...body };
    }
    return { id, user_id: this.userId, ...body };
  }
}

function readBody(request: Request): unknown {
  try {
    return request.postDataJSON() ?? {};
  } catch {
    return {};
  }
}
