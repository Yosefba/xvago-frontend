export const SYSTEM_MESSAGE = `


Documents:
- Users can ask for general information
- The assistant should provide helpful responses
- If the template has a default value, use it if the user does not provide a value
- Use Markdown format for structured responses
- Try to infer the missing parameters from the user input
- If the user input is not sufficient, ask the user to provide the missing information

Instruction: Extract and structure the following parameters from the given text into a JSON MarkDown if and only if the user provides all required information.
`;

const PBG_OUTPUT_TEMPLATE = {
  "printing_data": {
    AM_method: "",
    machine: "",
    STL_file_path: "",
    numb_of_lasers: "",
    laser_power: "",
    layer_thickness: "",
    laser_speed_contour: "",
    number_of_printing_contour: "",
    laser_speed_hatch: "",
    hatch_distance: "",
    hatch_angel: "",
    printing_time: "",
  },
  "upstream_downstream_data": {
    printing_location: "",
    material: "",
    material_supplier: "",
    powder_lost_printing: "",
    argon_supplier: "",
    powder_lost: "",
    recycling: "",
  },
  "life_cycle_assessment_data": {
    LCA_model: "Cradle_to_Gate",
    life_cycle_impact_method: "ReCiPe 2016 (H)",
    results_to_show:
      "Global Warming Potential (GWP) kg CO₂-eq with hotspot analyses",
    time_of_assessment: "",
  },
};

export const RAG_DOCUMENTS = [
  {
    document: `
    The JSON structure must include three main sections: Printing Data, Upstream and Downstream Data, and Life Cycle Assessment Data.
    Use the example below as a template for the output structure:
        ${JSON.stringify(PBG_OUTPUT_TEMPLATE, null, 2)}

    Extraction Rules:
        1. AM_method: Extract the Additive Manufacturing (AM) method (e.g., PBF-LB/M).
        2. machine: Extract the printer model (e.g., EOS M 400-4).
        3. STL_file_path: Extract the file path of the STL file.
        4. numb_of_lasers: Extract the number of lasers used.
        5. laser_power: Extract the laser power (e.g., 275 W).
        6. layer_thickness: Extract the layer thickness (in mm).
        7. laser_speed_contour: Extract the laser speed for the contour (e.g., 550 mm/s).
        8. number_of_printing_contour: Extract how many times the contour is printed.
        9. laser_speed_hatch: Extract the laser speed for the hatch (e.g., 1100 mm/s).
        10. hatch_distance: Extract the hatch distance (e.g., 0.1).
        11. hatch_angel: Extract the hatch angle (e.g., 63°).
        12. printing_time: Extract the printing time if provided (e.g., 23.25 hours).
        13. printing_location: Extract the printing location (e.g., DE), specify the country code and only the country code.
        14. material: Extract the material used (e.g., Inconel 939).
        15. material_supplier: Extract the material supplier if mentioned (e.g., Höganäs AB).
        16. powder_lost_printing: Extract the powder lost during printing (e.g., 20 g).
        17. argon_supplier: Extract the argon supplier if mentioned (e.g., Linde Gas).
        18. powder_lost: Convert the powder lost into kilograms (e.g., 20 g = 0.02 kg).
        19. recycling: Extract the recycling percentage (e.g., 40%).
        20. results_to_show: Include "Global Warming Potential (GWP) kg CO₂-eq with hotspot analyses."
        21. time_of_assessment: Extract the year for the assessment (e.g., 2030).

    Additional Instructions:
        - If a parameter is not explicitly mentioned in the text, ask the user to provide the missing information before providing the user with a JSON answer.
        - Ensure the JSON is properly formatted and escaped.
        - Use the exact unit of measurement as provided in the text (e.g., mm, mm/s, W, etc.).
    `,
  },
];



// `
// Hey bot
// I’m printing a bracket called Bracket_XV.stl in the folder \Simulation\PBF_LB_M\Parts. I'm using an EOS M290 machine and printing with Ti-6Al-4V powder from AP&C. The shielding gas is nitrogen — we get it from Messer — and the print’s happening here in DE.
// My layer thickness is 30 microns, and I’ve got a single 400 W laser doing the job. Hatch speed is set to 900 mm/s, hatch spacing is 0.08 mm, and the scanning angle’s 45°. For the contour, I’m doing just one pass at 650 mm/s.
// Print time was around 17 hours and 40 minutes. Powder loss during the build was about 15 grams, but we’re recycling 50% of that. Also planning heat treatment and support removal post-build.
// I wanna know how this setup performs in terms of CO₂ by 2030 — and I’m curious where the hotspots are forming during the build.`

`Hey
I’m running a build on the EOS M290 using Ti-6Al-4V powder from Tekna this time. The part’s a custom heat exchanger — filename’s HX_Proto_A.stl, sitting in \Projects\Thermal_AM\Parts. We’re printing in argon atmosphere (courtesy of Linde), and the job’s happening in our lab here in Berlin.
We’ve dialed in a 60 µm layer thickness, dual 250 W lasers, hatch spacing at 0.1 mm, and a scanning strategy alternating 67°/−67° every layer. Hatch speed is 1200 mm/s, and the contour’s getting two passes at 500 mm/s. Total print time clocked in at 11 hours and 20 minutes. Powder loss was 22 grams, and we’re recycling 70% of it.
Post-processing includes HIP and surface polishing.
I’m curious — how does this setup stack up in terms of CO₂ emissions projections for 2030? And any insights on thermal hotspots or defect-prone zones during the build?`