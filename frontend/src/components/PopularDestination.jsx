import { useNavigate } from 'react-router-dom';
import popular_destinations from '../assets/destinationCard';

const PopularDestination = () => {
  const navigate = useNavigate();

  if (!popular_destinations || popular_destinations.length === 0) {
    return null;
  }

  const handleViewFlights = (destination) => {
    navigate(`/flight-search-result?to=${encodeURIComponent(destination)}`);
  };

  return (
    <section className="py-12">
      <div className="max-w-7xl mx-auto px-6 text-center">
        {/* Heading */}
        <h2 className="text-3xl md:text-4xl font-bold text-gray-800 mb-2">
          Popular Destinations
        </h2>
        <p className="text-gray-600 mb-10">
          Discover amazing places around the world with unbeatable flight deals
        </p>

        {/* Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          {popular_destinations.map((item, i) => (
            <div
              key={i}
              className="bg-white rounded-xl shadow-md overflow-hidden hover:shadow-lg transition"
              role="article"
              aria-label={`${item.destination}, ${item.country}`}
            >
              {/* Image */}
              <div className="relative">
                <img
                  src={item.image}
                  alt={`${item.destination} - ${item.country}`}
                  className="w-full h-48 object-cover"
                />
              </div>

              {/* Content */}
              <div className="p-4 text-left">
                <h3 className="text-lg font-semibold text-gray-800">
                  {item.destination}
                </h3>
                <h4 className="text-sm text-gray-500 mb-2">{item.country}</h4>
                <p className="text-gray-600 text-sm mb-4">{item.description}</p>
                <button
                  onClick={() => handleViewFlights(item.destination)}
                  className="w-full bg-sky-500 text-white font-medium py-2 rounded-lg hover:bg-sky-600 transition"
                  aria-label={`View flights to ${item.destination}`}
                >
                  View Flights
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default PopularDestination;
