import { Enquiry, OwnerApplication, Venue } from "../models/index.js";
import { enquiryInput, applicationInput } from "../validation.js";

export async function createEnquiry(req, res) {
  const data = enquiryInput.parse(req.body);
  if (
    data.venue &&
    !(await Venue.exists({ _id: data.venue, status: "published" }))
  )
    return res.status(400).json({ message: "Choose a published venue." });
  const result = await Enquiry.create(data);
  res
    .status(201)
    .json({ id: result._id, message: "Your enquiry has been received." });
}

export async function createOwnerApplication(req, res) {
  const { linkAccount, ...input } = req.body ?? {};
  if (linkAccount && !req.user)
    return res
      .status(401)
      .json({ message: "Please sign in again to link your application." });
  const data = applicationInput.parse(input);
  if (req.user) {
    data.applicant = req.user._id;
    data.email = req.user.email;
  }
  const result = await OwnerApplication.create(data);
  res.status(201).json({
    id: result._id,
    message: "Your venue application has been received for review.",
  });
}
