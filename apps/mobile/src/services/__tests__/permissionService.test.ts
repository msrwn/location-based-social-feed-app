import { check, request, RESULTS } from 'react-native-permissions';
import { permissionService } from '../permissionService';

describe('permissionService', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('should return granted when permission is granted', async () => {
    (check as jest.Mock).mockResolvedValue(RESULTS.GRANTED);
    const status = await permissionService.checkLocationPermission();
    expect(status).toBe(RESULTS.GRANTED);
  });

  it('should return denied when permission is denied', async () => {
    (check as jest.Mock).mockResolvedValue(RESULTS.DENIED);
    const status = await permissionService.checkLocationPermission();
    expect(status).toBe(RESULTS.DENIED);
  });

  it('should return granted when request is successful', async () => {
    (request as jest.Mock).mockResolvedValue(RESULTS.GRANTED);
    const status = await permissionService.requestLocationPermission();
    expect(status).toBe(RESULTS.GRANTED);
  });

  it('isGranted should return true for GRANTED and LIMITED', () => {
    expect(permissionService.isGranted(RESULTS.GRANTED)).toBe(true);
    expect(permissionService.isGranted(RESULTS.LIMITED)).toBe(true);
    expect(permissionService.isGranted(RESULTS.DENIED)).toBe(false);
    expect(permissionService.isGranted(RESULTS.BLOCKED)).toBe(false);
  });

  it('shouldShowRationale should return true for DENIED', () => {
    expect(permissionService.shouldShowRationale(RESULTS.DENIED)).toBe(true);
    expect(permissionService.shouldShowRationale(RESULTS.GRANTED)).toBe(false);
    expect(permissionService.shouldShowRationale(RESULTS.BLOCKED)).toBe(false);
  });
});
