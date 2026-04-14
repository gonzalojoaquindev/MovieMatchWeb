export interface Restaurant {
  fsq_id: string;
  name: string;
  location: {
    formatted_address: string;
    latitude?: number;
    longitude?: number;
  };
  categories?: Array<{
    id: string;
    name: string;
    icon?: {
      prefix: string;
      suffix: string;
    };
  }>;
  distance?: number;
}

interface FoursquareResponse {
  results: Restaurant[];
}

export async function getRestaurants(
  latitude: number = -29.9027,
  longitude: number = -71.2519,
  radius: number = 3000,
  limit: number = 10
): Promise<Restaurant[]> {
  try {
    const apiKey = import.meta.env.VITE_FOURSQUARE_API_KEY;
    console.log(apiKey)

    if (!apiKey) {
      throw new Error('Foursquare API key not configured');
    }

    const params = new URLSearchParams({
      query: 'restaurant',
      'll': `${latitude},${longitude}`,
      radius: radius.toString(),
      limit: limit.toString(),
    });

    const response = await fetch(
      `https://places-api.foursquare.com/v3/places/search?${params.toString()}`,
      {
        method: 'GET',
        headers: {
          Authorization: `Bearer ${apiKey}`,
          'X-Places-Api-Version': '2025-06-17',
          Accept: 'application/json',
        },
      }
    );

    if (!response.ok) {
      throw new Error(`Foursquare API error: ${response.statusText}`);
    }

    const data: FoursquareResponse = await response.json();
    return data.results || [];
  } catch (error) {
    console.error('Error fetching restaurants:', error);
    throw error;
  }
}
