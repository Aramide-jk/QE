import React from 'react';
import { describe, it, expect, vi, afterEach } from 'vitest';
import { render, screen, fireEvent, cleanup } from '@testing-library/react';
import { InteractiveCampusMap } from './interactive-campus-map';
import { LocationPicker } from './location-picker';
import { LocationDetails } from '../../lib/location/types';

afterEach(() => {
  cleanup();
});

describe('InteractiveCampusMap Component', () => {
  it('renders correctly with default Samaru campus zone and controls', () => {
    render(<InteractiveCampusMap />);
    expect(screen.getByTestId('interactive-campus-map')).toBeDefined();
    expect(screen.getByText('Samaru Campus')).toBeDefined();
    expect(screen.getByText('Kongo Campus')).toBeDefined();
  });

  it('switches campus zone when button clicked', () => {
    render(<InteractiveCampusMap />);
    const kongoBtn = screen.getByText('Kongo Campus');
    fireEvent.click(kongoBtn);
    expect(screen.getByText('Kongo Campus')).toBeDefined();
  });

  it('renders markers when pickup and dropoff coordinates are provided', () => {
    render(
      <InteractiveCampusMap
        pickupCoords={{ lat: 11.1420, lng: 7.6480 }}
        dropoffCoords={{ lat: 11.1510, lng: 7.6450 }}
      />
    );
    expect(screen.getByText('PICKUP')).toBeDefined();
    expect(screen.getByText('DROPOFF')).toBeDefined();
  });

  it('triggers onSelectCoordinates when map is clicked', () => {
    const handleSelect = vi.fn();
    render(<InteractiveCampusMap onSelectCoordinates={handleSelect} interactiveMode="pickup" />);
    const mapSvg = screen.getByTestId('campus-map-svg');
    fireEvent.click(mapSvg);
    expect(handleSelect).toHaveBeenCalledTimes(1);
  });
});

describe('LocationPicker Component', () => {
  const initialValue: LocationDetails = {
    address: 'Suleiman Hall, Block B',
    landmark: 'Suleiman Hall',
    zone: 'Samaru',
    coordinates: { lat: 11.1510, lng: 7.6450 },
  };

  it('renders with initial values and saved places chips', () => {
    const handleChange = vi.fn();
    render(
      <LocationPicker
        label="Delivery Location"
        value={initialValue}
        onChange={handleChange}
        savedPlaces={[
          {
            id: 'place-1',
            label: 'My Hostel Room',
            address: 'Suleiman Hall, Block B, Room 12',
            landmark: 'Suleiman Hall',
          },
        ]}
      />
    );

    expect(screen.getByText('Delivery Location')).toBeDefined();
    expect(screen.getByText('My Hostel Room')).toBeDefined();
    expect(screen.getByPlaceholderText('Select landmark or search campus location...')).toBeDefined();
  });

  it('toggles map view when "Select on Campus Map" is clicked', () => {
    const handleChange = vi.fn();
    render(<LocationPicker label="Pickup Location" value={initialValue} onChange={handleChange} />);

    const toggleBtn = screen.getByRole('button', { name: /select on campus map/i });
    fireEvent.click(toggleBtn);
    expect(screen.getByText('Hide Map')).toBeDefined();
    expect(screen.getByTestId('interactive-campus-map')).toBeDefined();
  });

  it('calls onChange when user selects a saved place', () => {
    const handleChange = vi.fn();
    render(
      <LocationPicker
        label="Delivery Location"
        value={initialValue}
        onChange={handleChange}
        savedPlaces={[
          {
            id: 'place-2',
            label: 'Faculty Office',
            address: 'Faculty of Science, Dean Office',
            landmark: 'Faculty of Science',
          },
        ]}
      />
    );

    const savedBtn = screen.getByText('Faculty Office');
    fireEvent.click(savedBtn);
    expect(handleChange).toHaveBeenCalledWith(
      expect.objectContaining({
        address: 'Faculty of Science, Dean Office',
        landmark: 'Faculty of Science',
      })
    );
  });
});
