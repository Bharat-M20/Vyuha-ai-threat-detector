import Incident from "../models/Incident.js";

export const getAllIncidents = async (
  req,
  res
) => {
  try {
    const incidents =
      await Incident.find()
        .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      incidents,
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      success: false,
      message: "Server Error",
    });
  }
};

export const resolveIncident =
  async (req, res) => {
    try {
      const { id } = req.params;

      const incident =
        await Incident.findByIdAndUpdate(
          id,
          {
            status: "RESOLVED",
          },
          {
            new: true,
          }
        );

      res.status(200).json({
        success: true,
        incident,
      });
    } catch (error) {
      console.error(error);

      res.status(500).json({
        success: false,
        message: "Server Error",
      });
    }
  };