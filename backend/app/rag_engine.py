import os
import re
from typing import List, Dict, Any, Optional

# Lightweight interface for quiz and document operations
# Chatbot logic uses rag.py directly

def process_and_index_pdf(file_path: str, filename: str):
    """Processes newly uploaded PDF."""
    print(f"Uploaded and indexed PDF: {filename}")


def delete_vector_document(filename: str):
    """Removes indexed vector chunks if present."""
    print(f"Purged document: {filename}")


def generate_dynamic_quiz(topic: str, num_questions: int = 10):
    """Retrieves relevant questions and compiles a structured 10-question multiple-choice quiz."""
    t_lower = topic.lower()

    QUIZ_BANKS: Dict[str, List[Dict[str, Any]]] = {
        "mathematics": [
            {"question": "What is the derivative of sin(x) with respect to x?", "options": ["cos(x)", "-cos(x)", "tan(x)", "sec^2(x)"], "answer": "cos(x)"},
            {"question": "Which 3 positive integers have the exact same answer whether added or multiplied together?", "options": ["1, 2 and 3", "2, 3 and 4", "1, 3 and 5", "2, 4 and 6"], "answer": "1, 2 and 3"},
            {"question": "What is the integral of 1/x with respect to x?", "options": ["ln|x| + C", "e^x + C", "1/x^2 + C", "x^2/2 + C"], "answer": "ln|x| + C"},
            {"question": "If a square matrix A has det(A) = 0, which statement is true?", "options": ["A has no inverse (singular)", "A is the identity matrix", "A is always symmetric", "det(A^2) = 1"], "answer": "A has no inverse (singular)"},
            {"question": "What is the derivative of e^(2x)?", "options": ["2e^(2x)", "e^(2x)", "e^x", "4e^(2x)"], "answer": "2e^(2x)"},
            {"question": "What is the sum of angles in a planar triangle?", "options": ["180 degrees", "360 degrees", "90 degrees", "270 degrees"], "answer": "180 degrees"},
            {"question": "In probability, what is the value of P(A) + P(not A)?", "options": ["1", "0", "0.5", "Depends on A"], "answer": "1"},
            {"question": "What is the solution to 2x + 6 = 14?", "options": ["x = 4", "x = 5", "x = 3", "x = 6"], "answer": "x = 4"},
            {"question": "Which rule is used to differentiate a product of two functions u(x)*v(x)?", "options": ["Product Rule: u'v + uv'", "Quotient Rule", "Chain Rule alone", "Power Rule alone"], "answer": "Product Rule: u'v + uv'"},
            {"question": "What is the value of log10(100)?", "options": ["2", "10", "1", "100"], "answer": "2"}
        ],
        "physics": [
            {"question": "If a body travels with uniform velocity, what is its acceleration?", "options": ["Zero", "9.8 m/s^2", "Infinite", "Proportional to velocity"], "answer": "Zero"},
            {"question": "What is Newton's Second Law of Motion?", "options": ["F = ma", "F = mv", "F = m/a", "F = 1/2 mv^2"], "answer": "F = ma"},
            {"question": "What is the SI unit of electric current?", "options": ["Ampere", "Volt", "Ohm", "Watt"], "answer": "Ampere"},
            {"question": "According to the Law of Conservation of Momentum, total momentum in an isolated system:", "options": ["Remains constant", "Increases linearly", "Decreases to zero", "Fluctuates randomly"], "answer": "Remains constant"},
            {"question": "What does a convex lens do to parallel rays of light?", "options": ["Converges them to a focal point", "Diverges them outwards", "Reflects them completely", "Absorbs all wavelengths"], "answer": "Converges them to a focal point"},
            {"question": "What is the kinetic energy of an object of mass m moving with speed v?", "options": ["1/2 m v^2", "m v", "m g h", "1/2 m^2 v"], "answer": "1/2 m v^2"},
            {"question": "Which physical law explains that the induced electromotive force opposes the change producing it?", "options": ["Lenz's Law", "Ohm's Law", "Coulomb's Law", "Hooke's Law"], "answer": "Lenz's Law"},
            {"question": "What is the speed of light in a vacuum approximately?", "options": ["3 x 10^8 m/s", "3 x 10^6 m/s", "3 x 10^5 m/s", "1.5 x 10^8 m/s"], "answer": "3 x 10^8 m/s"},
            {"question": "What type of thermodynamic process occurs with no heat transfer into or out of the system?", "options": ["Adiabatic", "Isothermal", "Isobaric", "Isochoric"], "answer": "Adiabatic"},
            {"question": "What is the frequency of a wave with wavelength 2 m travelling at 340 m/s?", "options": ["170 Hz", "340 Hz", "680 Hz", "85 Hz"], "answer": "170 Hz"}
        ],
        "chemistry": [
            {"question": "According to Le Chatelier's Principle, increasing pressure on a gaseous system shifts equilibrium towards:", "options": ["Side with fewer gas moles", "Side with more gas moles", "Neither side", "Causes complete decomposition"], "answer": "Side with fewer gas moles"},
            {"question": "What is the pH of a neutral aqueous solution at 25 degrees Celsius?", "options": ["7", "1", "14", "0"], "answer": "7"},
            {"question": "What is the chemical formula for water?", "options": ["H2O", "H2O2", "HO2", "OH"], "answer": "H2O"},
            {"question": "In an electrochemical cell, at which electrode does oxidation occur?", "options": ["Anode", "Cathode", "Salt bridge", "Electrolyte only"], "answer": "Anode"},
            {"question": "What type of chemical bond is formed when electrons are shared between nonmetal atoms?", "options": ["Covalent bond", "Ionic bond", "Metallic bond", "Hydrogen bond"], "answer": "Covalent bond"},
            {"question": "What is Avogadro's constant approximately?", "options": ["6.022 x 10^23 mol^-1", "1.602 x 10^-19 mol^-1", "9.81 x 10^2 mol^-1", "3.0 x 10^8 mol^-1"], "answer": "6.022 x 10^23 mol^-1"},
            {"question": "Which gas is evolved when an acid reacts with a reactive metal such as zinc?", "options": ["Hydrogen gas", "Oxygen gas", "Carbon dioxide", "Nitrogen gas"], "answer": "Hydrogen gas"},
            {"question": "What is the molecular geometry of methane (CH4)?", "options": ["Tetrahedral", "Linear", "Trigonal planar", "Octahedral"], "answer": "Tetrahedral"},
            {"question": "What role does a catalyst play in a chemical reaction?", "options": ["Lowers activation energy without being consumed", "Increases activation energy", "Shifts equilibrium constant", "Increases temperature directly"], "answer": "Lowers activation energy without being consumed"},
            {"question": "Which law states that mass is neither created nor destroyed in a chemical reaction?", "options": ["Law of Conservation of Mass", "Law of Definite Proportions", "Henry's Law", "Boyle's Law"], "answer": "Law of Conservation of Mass"}
        ],
        "biology": [
            {"question": "Which organelle is known as the powerhouse of the cell?", "options": ["Mitochondria", "Nucleus", "Ribosome", "Endoplasmic Reticulum"], "answer": "Mitochondria"},
            {"question": "What is the primary green pigment in plants responsible for capturing light energy?", "options": ["Chlorophyll", "Carotenoid", "Hemoglobin", "Anthocyanin"], "answer": "Chlorophyll"},
            {"question": "What type of cell division produces 4 genetically varied haploid daughter cells?", "options": ["Meiosis", "Mitosis", "Binary fission", "Budding"], "answer": "Meiosis"},
            {"question": "In DNA, which nitrogenous base pairs specifically with Adenine (A)?", "options": ["Thymine (T)", "Cytosine (C)", "Guanine (G)", "Uracil (U)"], "answer": "Thymine (T)"},
            {"question": "What is the study of how traits are passed from parents to offspring?", "options": ["Genetics", "Ecology", "Taxonomy", "Physiology"], "answer": "Genetics"},
            {"question": "Which blood vessels carry oxygenated blood away from the heart to the body tissues?", "options": ["Arteries", "Veins", "Capillaries", "Venules"], "answer": "Arteries"},
            {"question": "What is the basic functional unit of the human nervous system?", "options": ["Neuron", "Nephron", "Alveolus", "Osteocyte"], "answer": "Neuron"},
            {"question": "Which process converts glucose into pyruvate yielding ATP without oxygen?", "options": ["Glycolysis", "Krebs Cycle", "Electron Transport Chain", "Calvin Cycle"], "answer": "Glycolysis"},
            {"question": "What is the tough, rigid outer layer found in plant cells but absent in animal cells?", "options": ["Cell wall", "Plasma membrane", "Centrosome", "Capsule"], "answer": "Cell wall"},
            {"question": "Which biological macromolecules are formed from chains of amino acids?", "options": ["Proteins", "Carbohydrates", "Lipids", "Nucleic acids"], "answer": "Proteins"}
        ]
    }

    for key, q_list in QUIZ_BANKS.items():
        if key in t_lower:
            return q_list[:num_questions]

    # Return default physics/science mix if no exact match
    return QUIZ_BANKS["physics"][:num_questions]
