/** Plate format regex map */
const plateRegexMap = {
    "AA-00-00": /^[A-Z]{2}-\d{2}-\d{2}$/,
    "AA-00-00 | 00-00-AA": /^([A-Z]{2}-\d{2}-\d{2})|(\d{2}-\d{2}-[A-Z]{2})$/,
    "00-00-AA": /^\d{2}-\d{2}-[A-Z]{2}$/,
    "00-00-AA | 00-AA-00": /^(\d{2}-\d{2}-[A-Z]{2})|(\d{2}-[A-Z]{2}-\d{2})$/,
    "00-AA-00": /^\d{2}-[A-Z]{2}-\d{2}$/,
    "00-AA-00 | AA-00-AA": /^(\d{2}-[A-Z]{2}-\d{2})|([A-Z]{2}-\d{2}-[A-Z]{2})$/,
    "AA-00-AA": /^[A-Z]{2}-\d{2}-[A-Z]{2}$/
};

/** Function to get plate format from year */
const getPlateFormat = (year) => {
    if (year < 1992) return "AA-00-00";
    else if (year === 1992) return "AA-00-00 | 00-00-AA";
    else if (year < 2005) return "00-00-AA";
    else if (year === 2005) return "00-00-AA | 00-AA-00";
    else if (year < 2020) return "00-AA-00";
    else if (year === 2020) return "00-AA-00 | AA-00-AA";
    else return "AA-00-AA";
};

module.exports = { plateRegexMap, getPlateFormat };