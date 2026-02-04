import featured_list from "../assets/featuredCard";

const FeaturedCard = () => {
  if (!featured_list || featured_list.length === 0) {
    return null;
  }

  return (
    <section className="bg-gray-50">
      <div className="flex flex-col justify-center items-center text-center py-16 px-4">
        {/* Heading */}
        <h2 className="text-3xl md:text-4xl font-bold mb-10">
          Why Choose AKB Travels?
        </h2>

        {/* Cards Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 w-full max-w-6xl">
          {featured_list.map((item, i) => (
            <div
              key={i}
              className="bg-white p-8 rounded-2xl shadow-md flex flex-col justify-center items-center text-center hover:scale-105 transition-transform duration-300"
              role="article"
              aria-label={item.heading}
            >
              {/* Icon */}
              <div className="text-5xl mb-4" aria-hidden="true">{item.icon}</div>

              {/* Heading */}
              <h3 className="text-lg font-semibold mb-2">{item.heading}</h3>

              {/* Description */}
              <p className="text-gray-600 text-sm">{item.description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default FeaturedCard;
