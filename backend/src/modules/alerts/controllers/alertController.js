import Alert from "../models/Alert.js";

export const getAllAlerts = async (
  req,
  res
) => {
  try {
    const alerts = await Alert.find()
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      alerts,
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      success: false,
      message: "Server Error",
    });
  }
};

export const resolveAlert = async (
  req,
  res
) => {
  try {
    const { id } = req.params;

    const alert =
      await Alert.findByIdAndUpdate(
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
      alert,
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      success: false,
      message: "Server Error",
    });
  }
};