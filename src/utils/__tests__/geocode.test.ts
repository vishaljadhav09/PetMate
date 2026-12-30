import { geocodeArea } from '../geocode';

const address = {
  addressLine: '12 Private Lane',
  city: 'Pune',
  state: 'Maharashtra',
  pincode: '411001',
};

const respond = (body: unknown) => ({ ok: true, json: async () => body }) as Response;

describe('geocodeArea', () => {
  const fetchMock = jest.fn();

  beforeEach(() => {
    fetchMock.mockReset();
    global.fetch = fetchMock;
  });

  it('looks up the pincode and never sends the street line', async () => {
    fetchMock.mockResolvedValue(respond([{ lat: '18.53', lon: '73.88' }]));

    await expect(geocodeArea(address)).resolves.toEqual({ lat: 18.53, lng: 73.88 });
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(fetchMock.mock.calls[0][0]).toContain('postalcode=411001');
    expect(fetchMock.mock.calls[0][0]).not.toContain('Private');
  });

  it('falls back to city and state', async () => {
    fetchMock
      .mockResolvedValueOnce(respond([]))
      .mockResolvedValueOnce(respond([{ lat: '18.5', lon: '73.8' }]));

    await expect(geocodeArea(address)).resolves.toEqual({ lat: 18.5, lng: 73.8 });
    expect(fetchMock.mock.calls[1][0]).toContain('q=Pune%2C%20Maharashtra');
  });

  it('returns null when the service is unreachable', async () => {
    fetchMock.mockRejectedValue(new Error('offline'));

    await expect(geocodeArea(address)).resolves.toBeNull();
  });
});
