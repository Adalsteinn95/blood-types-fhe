/// Blood type 3-bit encoding used throughout the system.
///
/// Bit layout: (A antigen, B antigen, Rh factor)
///   O-  = 000   O+  = 001
///   B-  = 010   B+  = 011
///   A-  = 100   A+  = 101
///   AB- = 110   AB+ = 111
///
/// Compatibility rule (red blood cell donation):
///   compatible = (!donorA || recipientA) && (!donorB || recipientB) && (!donorRh || recipientRh)
///
/// Intuition: a donor antigen is only safe if the recipient also has it (or the donor lacks it).
use serde::{Deserialize, Serialize};

#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "SCREAMING-KEBAB-CASE")]
pub enum BloodType {
    #[serde(rename = "O-")]
    ONeg,
    #[serde(rename = "O+")]
    OPos,
    #[serde(rename = "A-")]
    ANeg,
    #[serde(rename = "A+")]
    APos,
    #[serde(rename = "B-")]
    BNeg,
    #[serde(rename = "B+")]
    BPos,
    #[serde(rename = "AB-")]
    ABNeg,
    #[serde(rename = "AB+")]
    ABPos,
}

/// Returns (a_antigen, b_antigen, rh_factor) bits for the given blood type.
impl BloodType {
    pub fn to_bits(self) -> (bool, bool, bool) {
        match self {
            BloodType::ONeg  => (false, false, false), // 000
            BloodType::OPos  => (false, false, true),  // 001
            BloodType::BNeg  => (false, true,  false), // 010
            BloodType::BPos  => (false, true,  true),  // 011
            BloodType::ANeg  => (true,  false, false), // 100
            BloodType::APos  => (true,  false, true),  // 101
            BloodType::ABNeg => (true,  true,  false), // 110
            BloodType::ABPos => (true,  true,  true),  // 111
        }
    }

    pub fn label(self) -> &'static str {
        match self {
            BloodType::ONeg  => "O-",
            BloodType::OPos  => "O+",
            BloodType::ANeg  => "A-",
            BloodType::APos  => "A+",
            BloodType::BNeg  => "B-",
            BloodType::BPos  => "B+",
            BloodType::ABNeg => "AB-",
            BloodType::ABPos => "AB+",
        }
    }

    pub fn from_str(s: &str) -> Option<Self> {
        match s {
            "O-"  => Some(BloodType::ONeg),
            "O+"  => Some(BloodType::OPos),
            "A-"  => Some(BloodType::ANeg),
            "A+"  => Some(BloodType::APos),
            "B-"  => Some(BloodType::BNeg),
            "B+"  => Some(BloodType::BPos),
            "AB-" => Some(BloodType::ABNeg),
            "AB+" => Some(BloodType::ABPos),
            _ => None,
        }
    }

    /// Plaintext compatibility check — used only for validation/testing.
    /// The real computation happens over encrypted bits in fhe::operations.
    #[allow(dead_code)]
    pub fn is_compatible_donor_for(donor: BloodType, recipient: BloodType) -> bool {
        let (da, db, dr) = donor.to_bits();
        let (ra, rb, rr) = recipient.to_bits();
        (!da || ra) && (!db || rb) && (!dr || rr)
    }
}

#[allow(dead_code)]
pub const ALL_BLOOD_TYPES: [BloodType; 8] = [
    BloodType::ONeg,
    BloodType::OPos,
    BloodType::ANeg,
    BloodType::APos,
    BloodType::BNeg,
    BloodType::BPos,
    BloodType::ABNeg,
    BloodType::ABPos,
];
