export interface HotelRow {
  id: number;
  name: string;
  city: string;
  star_rating: number;
  active: boolean;
  created_at: Date;
  updated_at: Date;
}

export interface Hotel {
  id: number;
  name: string;
  city: string;
  starRating: number;
  active: boolean;
}

export interface CreateHotelInput {
  name: string;
  city: string;
  starRating: number;
}
