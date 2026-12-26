import { Venue } from "../models/index.js";
import { venueQuery, slugParam } from "../validation.js";

const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const publicProjection = {
  name: 1,
  slug: 1,
  area: 1,
  address: 1,
  description: 1,
  images: 1,
  amenities: 1,
  grounds: 1,
  minimumRate: 1,
};

function publicPipeline(match, sport) {
  return [
    { $match: match },
    {
      $lookup: {
        from: "grounds",
        let: { venueId: "$_id" },
        pipeline: [
          {
            $match: {
              active: true,
              ...(sport ? { sport } : {}),
              $expr: { $eq: ["$venue", "$$venueId"] },
            },
          },
          { $project: { name: 1, sport: 1, hourlyRate: 1, peakRate: 1 } },
        ],
        as: "grounds",
      },
    },
    { $match: { "grounds.0": { $exists: true } } },
    { $addFields: { minimumRate: { $min: "$grounds.hourlyRate" } } },
    { $project: publicProjection },
  ];
}

export async function listVenues(req, res) {
  const query = venueQuery.parse(req.query);
  const match = {
    status: "published",
    ...(query.area ? { area: query.area } : {}),
  };
  if (query.search)
    match.$or = ["name", "area"].map((field) => ({
      [field]: { $regex: escapeRegex(query.search), $options: "i" },
    }));
  const results = await Venue.aggregate([
    ...publicPipeline(match, query.sport),
    {
      $sort:
        query.sort === "price"
          ? { minimumRate: 1, name: 1, _id: 1 }
          : { name: 1, _id: 1 },
    },
    {
      $facet: {
        data: [
          { $skip: (query.page - 1) * query.limit },
          { $limit: query.limit },
        ],
        count: [{ $count: "total" }],
      },
    },
  ]);
  const result = results[0] || { data: [], count: [] };
  res.json({
    data: result.data,
    total: result.count[0]?.total || 0,
    page: query.page,
    limit: query.limit,
  });
}

export async function getVenue(req, res) {
  const slug = slugParam.parse(req.params.slug);
  const [venue] = await Venue.aggregate(
    publicPipeline({ status: "published", slug }),
  );
  if (!venue) return res.status(404).json({ message: "Ground not found." });
  res.json({ data: venue });
}
