// Mock the database module before importing controller
jest.mock('../../src/config/database', () => ({
  query: jest.fn(),
}));

const db = require('../../src/config/database');

// Import controller functions after mocking
const {
  getAllCities,
  getCityById,
  addCity,
  deleteCity,
} = require('../../src/controllers/cityController');

// Helper to create mock req/res/next
const createMocks = (params = {}, body = {}, query = {}) => {
  const req = { params, body, query };
  const res = {
    status: jest.fn().mockReturnThis(),
    json: jest.fn().mockReturnThis(),
  };
  const next = jest.fn();
  return { req, res, next };
};

describe('cityController', () => {
  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('getAllCities', () => {
    it('should return all cities', async () => {
      const mockCities = [
        { id: 1, name: 'Paris', country: 'FR' },
        { id: 2, name: 'London', country: 'GB' },
      ];
      db.query.mockResolvedValue({ rows: mockCities });

      const { req, res, next } = createMocks();
      await getAllCities(req, res, next);

      expect(db.query).toHaveBeenCalledWith('SELECT * FROM cities ORDER BY name');
      expect(res.json).toHaveBeenCalledWith({
        success: true,
        data: mockCities,
      });
    });

    it('should call next on error', async () => {
      const error = new Error('DB Error');
      db.query.mockRejectedValue(error);

      const { req, res, next } = createMocks();
      await getAllCities(req, res, next);

      expect(next).toHaveBeenCalledWith(error);
    });
  });

  describe('getCityById', () => {
    it('should return a city by id', async () => {
      const mockCity = { id: 1, name: 'Paris', country: 'FR' };
      db.query.mockResolvedValue({ rows: [mockCity] });

      const { req, res, next } = createMocks({ id: '1' });
      await getCityById(req, res, next);

      expect(res.json).toHaveBeenCalledWith({
        success: true,
        data: mockCity,
      });
    });

    it('should return 404 if city not found', async () => {
      db.query.mockResolvedValue({ rows: [] });

      const { req, res, next } = createMocks({ id: '999' });
      await getCityById(req, res, next);

      expect(res.status).toHaveBeenCalledWith(404);
      expect(res.json).toHaveBeenCalledWith({
        error: { message: 'City not found' },
      });
    });
  });

  describe('addCity', () => {
    const validBody = {
      name: 'Tokyo',
      country: 'JP',
      latitude: 35.6762,
      longitude: 139.6503,
    };

    it('should add a new city successfully', async () => {
      const newCity = { id: 3, ...validBody };
      db.query
        .mockResolvedValueOnce({ rows: [] }) // Check duplicates
        .mockResolvedValueOnce({ rows: [newCity] }); // Insert

      const { req, res, next } = createMocks({}, validBody);
      await addCity(req, res, next);

      expect(res.status).toHaveBeenCalledWith(201);
      expect(res.json).toHaveBeenCalledWith({
        success: true,
        data: newCity,
      });
    });

    it('should return 400 for missing fields', async () => {
      const { req, res, next } = createMocks({}, { name: 'Tokyo' });
      await addCity(req, res, next);

      expect(res.status).toHaveBeenCalledWith(400);
    });

    it('should return 409 for duplicate city', async () => {
      db.query.mockResolvedValue({ rows: [{ id: 1 }] });

      const { req, res, next } = createMocks({}, validBody);
      await addCity(req, res, next);

      expect(res.status).toHaveBeenCalledWith(409);
    });
  });

  describe('deleteCity', () => {
    it('should delete a city', async () => {
      const deletedCity = { id: 1, name: 'Paris', country: 'FR' };
      db.query.mockResolvedValue({ rows: [deletedCity] });

      const { req, res, next } = createMocks({ id: '1' });
      await deleteCity(req, res, next);

      expect(res.json).toHaveBeenCalledWith({
        success: true,
        message: 'City Paris deleted',
        data: deletedCity,
      });
    });

    it('should return 404 if city not found', async () => {
      db.query.mockResolvedValue({ rows: [] });

      const { req, res, next } = createMocks({ id: '999' });
      await deleteCity(req, res, next);

      expect(res.status).toHaveBeenCalledWith(404);
    });
  });
});
