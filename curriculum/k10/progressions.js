/* How the concepts connect: the research behind the Curriculum gear map (g23-teach.html#curriculum).
 * links: from -> to, with type (prerequisite, cross-grade, related, extension, application), a one-line reason, and the
 *   source (sources[].key) with the section ("where"). Ids are G23_BUILT ids, or p:<grade>:<standard> for a line of
 *   curriculum/k10/planned.js.
 * order: the teaching sequence of each grade and strand ("<grade>|<strand>"). Neighbours in it sit side by side as
 *   meshing gears.
 * Built from the Common Core Standards Writing Team Progressions documents, the CCSS text, the IES fractions guide
 *   (Siegler et al. 2010), Confrey et al. (2009) and Clements and Sarama. CAUTION (8 Dec 2026): the source documents
 *   could not be opened from the build session, so each source was confirmed to exist but sections are named from
 *   knowledge, without page numbers. Check pages before quoting. The map uses these links in place of the uncited
 *   after lists in g23/catalog.js; those are unchanged (they also drive evidence carried forward in the dashboard).
 * When a planned concept is built, change its p:… id here to the new module id. */
window.K10_PROGRESSIONS = {
 "generated": "2026-12-08",
 "note": "Section names are cited from the progression documents and CCSS text; page numbers were not verified (the source hosts were not reachable from this session).",
 "sources": [
  {
   "key": "prog-oa",
   "title": "Progressions for the Common Core State Standards in Mathematics: K, Counting and Cardinality; K-5, Operations and Algebraic Thinking",
   "author": "Common Core Standards Writing Team",
   "year": 2011,
   "url": "https://archive.math.arizona.edu/ime/progressions/"
  },
  {
   "key": "prog-nbt",
   "title": "Progressions: K-5, Number and Operations in Base Ten",
   "author": "Common Core Standards Writing Team",
   "year": 2015,
   "url": "https://archive.math.arizona.edu/ime/progressions/"
  },
  {
   "key": "prog-nf",
   "title": "Progressions: 3-5, Number and Operations - Fractions",
   "author": "Common Core Standards Writing Team",
   "year": 2013,
   "url": "https://archive.math.arizona.edu/ime/progressions/"
  },
  {
   "key": "prog-md",
   "title": "Progressions: K-3, Categorical Data; Grades 2-5, Measurement Data",
   "author": "Common Core Standards Writing Team",
   "year": 2011,
   "url": "https://archive.math.arizona.edu/ime/progressions/"
  },
  {
   "key": "prog-gm",
   "title": "Progressions: K-5, Geometric Measurement",
   "author": "Common Core Standards Writing Team",
   "year": 2012,
   "url": "https://archive.math.arizona.edu/ime/progressions/"
  },
  {
   "key": "prog-g",
   "title": "Progressions: K-6, Geometry",
   "author": "Common Core Standards Writing Team",
   "year": 2012,
   "url": "https://archive.math.arizona.edu/ime/progressions/"
  },
  {
   "key": "prog-rp",
   "title": "Progressions: 6-7, Ratios and Proportional Relationships",
   "author": "Common Core Standards Writing Team",
   "year": 2011,
   "url": "https://archive.math.arizona.edu/ime/progressions/"
  },
  {
   "key": "prog-ns",
   "title": "Progressions: 6-8, The Number System; High School, Number",
   "author": "Common Core Standards Writing Team",
   "year": 2013,
   "url": "https://archive.math.arizona.edu/ime/progressions/"
  },
  {
   "key": "prog-ee",
   "title": "Progressions: 6-8, Expressions and Equations",
   "author": "Common Core Standards Writing Team",
   "year": 2011,
   "url": "https://archive.math.arizona.edu/ime/progressions/"
  },
  {
   "key": "prog-sp",
   "title": "Progressions: 6-8, Statistics and Probability",
   "author": "Common Core Standards Writing Team",
   "year": 2011,
   "url": "https://archive.math.arizona.edu/ime/progressions/"
  },
  {
   "key": "prog-f",
   "title": "Progressions: Grade 8, High School, Functions",
   "author": "Common Core Standards Writing Team",
   "year": 2013,
   "url": "https://archive.math.arizona.edu/ime/progressions/"
  },
  {
   "key": "prog-alg",
   "title": "Progressions: High School, Algebra",
   "author": "Common Core Standards Writing Team",
   "year": 2013,
   "url": "https://achievethecore.org/file/1493"
  },
  {
   "key": "prog-hs-sp",
   "title": "Progressions: High School, Statistics and Probability (draft)",
   "author": "Common Core Standards Writing Team",
   "year": 2012,
   "url": "https://archive.math.arizona.edu/ime/progressions/"
  },
  {
   "key": "prog-2023",
   "title": "Progressions for the Common Core State Standards for Mathematics (compiled edition, May 24, 2023; contains all the progressions above)",
   "author": "Common Core Standards Writing Team; Institute for Mathematics and Education, University of Arizona",
   "year": 2023,
   "url": "https://webnew.ped.state.nm.us/wp-content/uploads/2025/04/Progressions-for-the-Common-Core-State-Standards-Math_05.23-version.pdf"
  },
  {
   "key": "ccss",
   "title": "Common Core State Standards for Mathematics",
   "author": "National Governors Association Center for Best Practices & Council of Chief State School Officers",
   "year": 2010,
   "url": "https://www.thecorestandards.org/Math/"
  },
  {
   "key": "coherence-map",
   "title": "Coherence Map (based on J. Zimba, Wiring Diagram)",
   "author": "Student Achievement Partners (Achieve the Core)",
   "year": 2015,
   "url": "https://tools.achievethecore.org/coherence-map/"
  },
  {
   "key": "ies-fractions",
   "title": "Developing Effective Fractions Instruction for Kindergarten Through 8th Grade (NCEE 2010-4039)",
   "author": "Siegler, R., Carpenter, T., Fennell, F., Geary, D., Lewis, J., Okamoto, Y., Thompson, L. & Wray, J.",
   "year": 2010,
   "url": "https://ies.ed.gov/ncee/wwc/PracticeGuide/15"
  },
  {
   "key": "confrey-2009",
   "title": "Equipartitioning/splitting as a foundation of rational number reasoning using learning trajectories (PME 33); expanded in Learning over Time (2014), pp. 61-96",
   "author": "Confrey, J., Maloney, A., Nguyen, K., Mojica, G. & Myers, M.",
   "year": 2009,
   "url": "https://efa.unisa.edu.au/wp-content/uploads/2025/09/Equipartitioning-A-foundaiton-for-Rational-Number-Reasoning.pdf"
  },
  {
   "key": "clements-sarama",
   "title": "Learning and Teaching Early Math: The Learning Trajectories Approach (3rd ed.)",
   "author": "Clements, D. H. & Sarama, J.",
   "year": 2021,
   "url": "https://www.routledge.com/Learning-and-Teaching-EarlyMath-The-Learning-Trajectories-Approach/Clements-Sarama/p/book/9780367521974"
  }
 ],
 "links": [
  {
   "from": "pv-bundle",
   "to": "pv-forms",
   "type": "prerequisite",
   "why": "Reading and writing numbers in expanded form (2.NBT.3) rests on knowing the digits stand for hundreds, tens and ones (2.NBT.1).",
   "source": "prog-nbt",
   "where": "Grade 2"
  },
  {
   "from": "pv-forms",
   "to": "pv-compare",
   "type": "prerequisite",
   "why": "2.NBT.4 compares three-digit numbers \"based on meanings of the hundreds, tens, and ones digits\".",
   "source": "ccss",
   "where": "2.NBT.4"
  },
  {
   "from": "pv-bundle",
   "to": "pv-skip",
   "type": "prerequisite",
   "why": "Skip-counting by 10s and 100s (2.NBT.2) counts the bundled units of 2.NBT.1.",
   "source": "prog-nbt",
   "where": "Grade 2"
  },
  {
   "from": "pv-forms",
   "to": "pv-plus10",
   "type": "prerequisite",
   "why": "Mentally adding 10 or 100 (2.NBT.8) means knowing which place changes.",
   "source": "prog-nbt",
   "where": "Grade 2"
  },
  {
   "from": "pv-skip",
   "to": "pv-plus10",
   "type": "related",
   "why": "Counting on by tens and hundreds and mentally adding 10 or 100 are the same structure.",
   "source": "prog-nbt",
   "where": "Grade 2"
  },
  {
   "from": "as-facts20",
   "to": "pv-odd-even",
   "type": "prerequisite",
   "why": "An even number is written as a sum of two equal addends, a doubles fact.",
   "source": "ccss",
   "where": "2.OA.3 (cluster: Work with equal groups of objects to gain foundations for multiplication)"
  },
  {
   "from": "pv-skip",
   "to": "pv-odd-even",
   "type": "related",
   "why": "2.OA.3 finds odd and even \"by pairing objects or counting them by 2s\".",
   "source": "ccss",
   "where": "2.OA.3"
  },
  {
   "from": "as-facts20",
   "to": "add-2d",
   "type": "prerequisite",
   "why": "Two-digit addition strategies (2.NBT.5) reuse within-20 strategies such as making a ten.",
   "source": "prog-nbt",
   "where": "Grade 2"
  },
  {
   "from": "pv-bundle",
   "to": "add-2d",
   "type": "prerequisite",
   "why": "2.NBT.5 adds within 100 \"using strategies based on place value\".",
   "source": "ccss",
   "where": "2.NBT.5"
  },
  {
   "from": "add-2d",
   "to": "sub-2d",
   "type": "prerequisite",
   "why": "2.NBT.5 subtracts using \"the relationship between addition and subtraction\".",
   "source": "ccss",
   "where": "2.NBT.5"
  },
  {
   "from": "add-2d",
   "to": "as-many",
   "type": "prerequisite",
   "why": "Adding up to four two-digit numbers extends two-digit addition.",
   "source": "ccss",
   "where": "2.NBT.6"
  },
  {
   "from": "sub-2d",
   "to": "as-models1000",
   "type": "prerequisite",
   "why": "Within 1000 (2.NBT.7) students compose and decompose hundreds as well as tens, extending the within-100 work.",
   "source": "prog-nbt",
   "where": "Grade 2"
  },
  {
   "from": "sub-2d",
   "to": "as-stories",
   "type": "prerequisite",
   "why": "2.OA.1 word problems are within 100, so they need two-digit addition and subtraction, not three-digit.",
   "source": "prog-oa",
   "where": "Grade 2 (problem types, add to / take from / put together / compare)"
  },
  {
   "from": "me-length",
   "to": "me-length-stories",
   "type": "prerequisite",
   "why": "Length word problems and number-line lengths use measured lengths.",
   "source": "ccss",
   "where": "2.MD.5, 2.MD.6"
  },
  {
   "from": "as-stories",
   "to": "me-length-stories",
   "type": "prerequisite",
   "why": "2.MD.5 uses \"addition and subtraction within 100 to solve word problems involving lengths\".",
   "source": "ccss",
   "where": "2.MD.5"
  },
  {
   "from": "pv-skip",
   "to": "me-money",
   "type": "prerequisite",
   "why": "Counting coins means skip-counting by 5s, 10s and 25s.",
   "source": "prog-md",
   "where": "Grades 2-5 Measurement Data, Grade 2 (money)"
  },
  {
   "from": "as-stories",
   "to": "me-money",
   "type": "prerequisite",
   "why": "2.MD.8 solves word problems with dollar bills and coins.",
   "source": "ccss",
   "where": "2.MD.8"
  },
  {
   "from": "pv-bundle",
   "to": "me-money",
   "type": "related",
   "why": "Dollars, dimes and pennies mirror hundreds, tens and ones.",
   "source": "prog-nbt",
   "where": "Grade 2"
  },
  {
   "from": "pv-skip",
   "to": "me-time",
   "type": "prerequisite",
   "why": "Telling time to the nearest five minutes uses counting by 5s.",
   "source": "ccss",
   "where": "2.MD.7"
  },
  {
   "from": "as-models1000",
   "to": "sub-1000",
   "type": "cross-grade",
   "why": "3.NBT.2 makes the Grade 2 within-1000 strategies fluent.",
   "source": "prog-nbt",
   "where": "Grade 3"
  },
  {
   "from": "as-models1000",
   "to": "as-algorithm",
   "type": "cross-grade",
   "why": "Written methods record the model-based composing and decomposing of tens and hundreds.",
   "source": "prog-nbt",
   "where": "Grade 3 / Grade 4 (algorithms)"
  },
  {
   "from": "sub-1000",
   "to": "as-algorithm",
   "type": "related",
   "why": "Same standard: fluent addition and subtraction within 1000 using strategies and algorithms.",
   "source": "ccss",
   "where": "3.NBT.2"
  },
  {
   "from": "as-facts20",
   "to": "as-equal",
   "type": "cross-grade",
   "why": "The equal sign as \"same as\" is built with within-20 equations such as 8 + ? = 11.",
   "source": "prog-oa",
   "where": "Grade 1 (meaning of the equal sign, 1.OA.7)"
  },
  {
   "from": "as-equal",
   "to": "md-related",
   "type": "related",
   "why": "Finding the unknown in any position of an equation needs the balance meaning of =.",
   "source": "ccss",
   "where": "3.OA.4"
  },
  {
   "from": "pv-compare",
   "to": "pv-round",
   "type": "cross-grade",
   "why": "Rounding (3.NBT.1) uses place-value comparison of three-digit numbers.",
   "source": "prog-nbt",
   "where": "Grade 3"
  },
  {
   "from": "pv-skip",
   "to": "pv-round",
   "type": "cross-grade",
   "why": "Rounding finds the nearest multiple of 10 or 100 on a number line.",
   "source": "prog-nbt",
   "where": "Grade 3"
  },
  {
   "from": "pv-odd-even",
   "to": "md-groups",
   "type": "cross-grade",
   "why": "The CCSS names Grade 2 equal-groups work as the foundation for 3.OA.1.",
   "source": "ccss",
   "where": "Grade 2 cluster \"Work with equal groups of objects to gain foundations for multiplication\" (2.OA.3-4) → 3.OA.1"
  },
  {
   "from": "pv-skip",
   "to": "md-groups",
   "type": "related",
   "why": "Skip-counting is an early way to find the total of equal groups.",
   "source": "prog-oa",
   "where": "Grade 3"
  },
  {
   "from": "md-groups",
   "to": "md-share",
   "type": "prerequisite",
   "why": "Division is understood through the same equal-groups situations, unknown group size or unknown number of groups.",
   "source": "prog-oa",
   "where": "Grade 3 (multiplication and division problem types)"
  },
  {
   "from": "md-share",
   "to": "md-related",
   "type": "prerequisite",
   "why": "3.OA.6: \"Understand division as an unknown-factor problem.\"",
   "source": "ccss",
   "where": "3.OA.6"
  },
  {
   "from": "md-groups",
   "to": "md-properties",
   "type": "prerequisite",
   "why": "Arrays show the commutative and distributive properties.",
   "source": "prog-oa",
   "where": "Grade 3 (properties of operations)"
  },
  {
   "from": "md-properties",
   "to": "md-facts",
   "type": "prerequisite",
   "why": "3.OA.7 builds fluency \"using strategies such as ... properties of operations\".",
   "source": "ccss",
   "where": "3.OA.7"
  },
  {
   "from": "md-related",
   "to": "md-facts",
   "type": "prerequisite",
   "why": "3.OA.7 also uses \"the relationship between multiplication and division\".",
   "source": "ccss",
   "where": "3.OA.7"
  },
  {
   "from": "md-facts",
   "to": "md-tens",
   "type": "prerequisite",
   "why": "9 × 80 uses 9 × 8 and place value.",
   "source": "ccss",
   "where": "3.NBT.3"
  },
  {
   "from": "pv-bundle",
   "to": "md-tens",
   "type": "cross-grade",
   "why": "3.NBT.3 uses \"strategies based on place value\".",
   "source": "ccss",
   "where": "3.NBT.3"
  },
  {
   "from": "md-related",
   "to": "md-stories",
   "type": "prerequisite",
   "why": "Word problems use both meanings of division and the unknown-factor link.",
   "source": "prog-oa",
   "where": "Grade 3 (problem types: equal groups, arrays, compare)"
  },
  {
   "from": "md-facts",
   "to": "md-patterns",
   "type": "prerequisite",
   "why": "Patterns in the multiplication table are explained with known facts and properties.",
   "source": "ccss",
   "where": "3.OA.9"
  },
  {
   "from": "md-stories",
   "to": "md-twostep",
   "type": "prerequisite",
   "why": "Two-step problems combine one-step multiplication and division problems.",
   "source": "ccss",
   "where": "3.OA.8"
  },
  {
   "from": "as-stories",
   "to": "md-twostep",
   "type": "cross-grade",
   "why": "Two-step addition and subtraction problems (2.OA.1) come before two-step problems with all four operations.",
   "source": "prog-oa",
   "where": "Grade 2 → Grade 3"
  },
  {
   "from": "pv-round",
   "to": "md-twostep",
   "type": "related",
   "why": "3.OA.8 checks reasonableness with estimation \"including rounding\".",
   "source": "ccss",
   "where": "3.OA.8"
  },
  {
   "from": "md-tens",
   "to": "md-area-model",
   "type": "prerequisite",
   "why": "Partial products such as 30 × 4 need multiplying by multiples of 10.",
   "source": "prog-nbt",
   "where": "Grade 4 (multi-digit multiplication)"
  },
  {
   "from": "ge-area-multiply",
   "to": "md-area-model",
   "type": "prerequisite",
   "why": "3.MD.7c: \"use area models to represent the distributive property\".",
   "source": "ccss",
   "where": "3.MD.7c"
  },
  {
   "from": "ge-shapes",
   "to": "fr-shares",
   "type": "cross-grade",
   "why": "Partitioning shapes into equal shares builds on 2.G.3 partitioning of circles and rectangles.",
   "source": "prog-g",
   "where": "Grade 2 (partitioning shapes, 2.G.3) → Grade 3 (3.G.2)"
  },
  {
   "from": "md-share",
   "to": "fr-shares",
   "type": "related",
   "why": "Equipartitioning (fair sharing) is a common root of division and fractions.",
   "source": "confrey-2009",
   "where": "Equipartitioning learning trajectory"
  },
  {
   "from": "md-share",
   "to": "fr-shares",
   "type": "related",
   "why": "Build initial fraction concepts on informal understanding of sharing.",
   "source": "ies-fractions",
   "where": "Recommendation 1"
  },
  {
   "from": "ge-area-tiles",
   "to": "fr-shares",
   "type": "related",
   "why": "3.G.2 asks for parts with equal areas.",
   "source": "ccss",
   "where": "3.G.2"
  },
  {
   "from": "fr-shares",
   "to": "fr-unit",
   "type": "prerequisite",
   "why": "3.NF.1: 1/b is the quantity formed by one part when a whole is partitioned into b equal parts.",
   "source": "prog-nf",
   "where": "Grade 3"
  },
  {
   "from": "fr-unit",
   "to": "fr-line",
   "type": "prerequisite",
   "why": "3.NF.2 places 1/b by partitioning 0 to 1 into b equal parts, then iterates it for a/b.",
   "source": "prog-nf",
   "where": "Grade 3"
  },
  {
   "from": "me-length-stories",
   "to": "fr-line",
   "type": "cross-grade",
   "why": "The Grade 2 number line as lengths from 0 is the model fractions are placed on in Grade 3.",
   "source": "prog-gm",
   "where": "Grade 2 (number line diagram, 2.MD.6)"
  },
  {
   "from": "fr-line",
   "to": "fr-equiv",
   "type": "prerequisite",
   "why": "Equivalent fractions are \"the same size, or the same point on a number line\".",
   "source": "ccss",
   "where": "3.NF.3a"
  },
  {
   "from": "fr-line",
   "to": "fr-compare",
   "type": "prerequisite",
   "why": "Same-denominator and same-numerator comparisons are reasoned from size of parts and position on the line, without equivalence.",
   "source": "prog-nf",
   "where": "Grade 3"
  },
  {
   "from": "fr-equiv",
   "to": "fr-compare",
   "type": "related",
   "why": "Both are parts of 3.NF.3 and are taught together.",
   "source": "ccss",
   "where": "3.NF.3"
  },
  {
   "from": "me-length",
   "to": "mass-volume",
   "type": "cross-grade",
   "why": "Measuring mass and liquid volume reuses unit and scale ideas first met with length.",
   "source": "prog-gm",
   "where": "Grade 3 (liquid volume and mass)"
  },
  {
   "from": "md-stories",
   "to": "mass-volume",
   "type": "application",
   "why": "3.MD.2 solves one-step problems with masses and volumes using all four operations.",
   "source": "ccss",
   "where": "3.MD.2"
  },
  {
   "from": "me-length-stories",
   "to": "me-temperature",
   "type": "cross-grade",
   "why": "Reading a thermometer is reading a vertical number-line scale.",
   "source": "ccss",
   "where": "2.MD.6 (no CCSS standard for temperature)"
  },
  {
   "from": "mass-volume",
   "to": "me-temperature",
   "type": "related",
   "why": "Both read scales on measuring tools.",
   "source": "prog-md",
   "where": "Measurement Data, Grade 3"
  },
  {
   "from": "me-time",
   "to": "me-elapsed",
   "type": "cross-grade",
   "why": "Elapsed time builds on telling time.",
   "source": "ccss",
   "where": "3.MD.1"
  },
  {
   "from": "me-length-stories",
   "to": "me-elapsed",
   "type": "cross-grade",
   "why": "3.MD.1 solves time problems \"by representing the problem on a number line diagram\".",
   "source": "ccss",
   "where": "3.MD.1"
  },
  {
   "from": "me-money",
   "to": "me-financial",
   "type": "extension",
   "why": "Earning, spending and saving extends money word problems.",
   "source": "ccss",
   "where": "2.MD.8 (no CCSS standard for financial literacy)"
  },
  {
   "from": "md-groups",
   "to": "da-graphs",
   "type": "prerequisite",
   "why": "Scaled picture and bar graphs (one picture for 5) use equal groups.",
   "source": "ccss",
   "where": "3.MD.3"
  },
  {
   "from": "as-stories",
   "to": "da-graphs",
   "type": "cross-grade",
   "why": "\"How many more / how many less\" questions from graphs are compare problems.",
   "source": "prog-md",
   "where": "Categorical Data, Grade 3"
  },
  {
   "from": "me-length",
   "to": "da-lineplots",
   "type": "related",
   "why": "Line plots show measured lengths.",
   "source": "prog-md",
   "where": "Measurement Data, Grade 3"
  },
  {
   "from": "fr-line",
   "to": "da-lineplots",
   "type": "prerequisite",
   "why": "Lengths are measured to halves and fourths of an inch, so the scale is a fraction number line.",
   "source": "ccss",
   "where": "3.MD.4"
  },
  {
   "from": "ge-shapes",
   "to": "ge-lines-angles",
   "type": "cross-grade",
   "why": "Describing shapes by attributes comes before naming lines, rays and angles as parts of them.",
   "source": "prog-g",
   "where": "Grade 3 / Grade 4"
  },
  {
   "from": "md-groups",
   "to": "ge-area-tiles",
   "type": "prerequisite",
   "why": "Unit squares in a rectangle are structured in equal rows, an array.",
   "source": "prog-gm",
   "where": "Grade 3 (area)"
  },
  {
   "from": "me-length",
   "to": "ge-area-tiles",
   "type": "cross-grade",
   "why": "Area measure reuses unit iteration from length; the side of a unit square is a unit length.",
   "source": "prog-gm",
   "where": "Grade 3 (area)"
  },
  {
   "from": "ge-area-tiles",
   "to": "ge-area-multiply",
   "type": "prerequisite",
   "why": "Find area by tiling, then show it is the same as multiplying the side lengths.",
   "source": "ccss",
   "where": "3.MD.7a"
  },
  {
   "from": "md-properties",
   "to": "ge-area-multiply",
   "type": "prerequisite",
   "why": "Area models represent the distributive property.",
   "source": "ccss",
   "where": "3.MD.7c"
  },
  {
   "from": "me-length",
   "to": "ge-perimeter",
   "type": "cross-grade",
   "why": "Perimeter is a length, the total distance around.",
   "source": "prog-gm",
   "where": "Grade 3 (perimeter)"
  },
  {
   "from": "as-many",
   "to": "ge-perimeter",
   "type": "cross-grade",
   "why": "Perimeter adds several side lengths.",
   "source": "ccss",
   "where": "3.MD.8"
  },
  {
   "from": "ge-area-multiply",
   "to": "ge-perimeter",
   "type": "related",
   "why": "3.MD.8 contrasts rectangles with the same perimeter and different areas.",
   "source": "ccss",
   "where": "3.MD.8"
  },
  {
   "from": "fr-equiv",
   "to": "g4-frac-equiv",
   "type": "cross-grade",
   "why": "Explains equivalence by a/b = (n×a)/(n×b), extending 3.NF.3.",
   "source": "ccss",
   "where": "4.NF.1"
  },
  {
   "from": "fr-compare",
   "to": "g4-frac-equiv",
   "type": "cross-grade",
   "why": "Compares fractions with different numerators and denominators, extending 3.NF.3d.",
   "source": "ccss",
   "where": "4.NF.2"
  },
  {
   "from": "fr-unit",
   "to": "g4-frac-add",
   "type": "cross-grade",
   "why": "Adding like fractions is joining unit fractions (4.NF.3a-b).",
   "source": "prog-nf",
   "where": "Grade 4"
  },
  {
   "from": "g4-frac-equiv",
   "to": "g4-frac-add",
   "type": "related",
   "why": "Mixed numbers are replaced with equivalent fractions.",
   "source": "ccss",
   "where": "4.NF.3c"
  },
  {
   "from": "g4-frac-add",
   "to": "p:4:4.NF.4",
   "type": "prerequisite",
   "why": "a/b as a multiple of 1/b (4.NF.4a) builds on decomposing a fraction as a sum of unit fractions.",
   "source": "prog-nf",
   "where": "Grade 4"
  },
  {
   "from": "md-groups",
   "to": "p:4:4.NF.4",
   "type": "cross-grade",
   "why": "4.NF.4: \"Apply and extend previous understandings of multiplication\".",
   "source": "ccss",
   "where": "4.NF.4"
  },
  {
   "from": "g4-frac-equiv",
   "to": "p:4:4.NF.6",
   "type": "prerequisite",
   "why": "Tenths are rewritten as hundredths before decimal notation is used.",
   "source": "ccss",
   "where": "4.NF.5, 4.NF.6"
  },
  {
   "from": "g4-frac-add",
   "to": "p:4:4.NF.6",
   "type": "related",
   "why": "4.NF.5 adds fractions with denominators 10 and 100.",
   "source": "ccss",
   "where": "4.NF.5"
  },
  {
   "from": "pv-compare",
   "to": "g4-place-value",
   "type": "related",
   "why": "Generalises place value and comparison to multi-digit numbers.",
   "source": "ccss",
   "where": "4.NBT.1-2"
  },
  {
   "from": "pv-round",
   "to": "g4-place-value",
   "type": "cross-grade",
   "why": "Rounding multi-digit numbers extends 3.NBT.1.",
   "source": "ccss",
   "where": "4.NBT.3"
  },
  {
   "from": "md-tens",
   "to": "g4-place-value",
   "type": "related",
   "why": "A digit is ten times what it is in the place to its right.",
   "source": "prog-nbt",
   "where": "Grade 4"
  },
  {
   "from": "as-algorithm",
   "to": "p:4:4.NBT.4",
   "type": "cross-grade",
   "why": "The standard algorithm for addition and subtraction is a refinement of the Grade 2-3 written methods.",
   "source": "prog-nbt",
   "where": "Grade 4"
  },
  {
   "from": "g4-place-value",
   "to": "p:4:4.NBT.4",
   "type": "prerequisite",
   "why": "The algorithm extends to any place because of the ten-times structure (4.NBT.1).",
   "source": "prog-nbt",
   "where": "Grade 4"
  },
  {
   "from": "md-area-model",
   "to": "g4-mult",
   "type": "cross-grade",
   "why": "Multi-digit multiplication is explained with area models and partial products.",
   "source": "prog-nbt",
   "where": "Grade 4"
  },
  {
   "from": "g4-place-value",
   "to": "g4-mult",
   "type": "prerequisite",
   "why": "4.NBT.5 uses \"strategies based on place value\".",
   "source": "ccss",
   "where": "4.NBT.5"
  },
  {
   "from": "g4-mult",
   "to": "g4-divide",
   "type": "prerequisite",
   "why": "Division is approached as finding an unknown factor, using multiplication.",
   "source": "prog-nbt",
   "where": "Grade 4"
  },
  {
   "from": "md-related",
   "to": "g4-divide",
   "type": "related",
   "why": "4.NBT.6 uses \"the relationship between multiplication and division\".",
   "source": "ccss",
   "where": "4.NBT.6"
  },
  {
   "from": "md-stories",
   "to": "p:4:4.OA.2",
   "type": "cross-grade",
   "why": "Multiplicative comparison adds a new problem type to the Grade 3 problem types.",
   "source": "prog-oa",
   "where": "Grade 4 (multiplicative compare)"
  },
  {
   "from": "md-twostep",
   "to": "p:4:4.OA.3",
   "type": "cross-grade",
   "why": "Multistep problems extend Grade 3 two-step problems.",
   "source": "prog-oa",
   "where": "Grade 4"
  },
  {
   "from": "g4-divide",
   "to": "p:4:4.OA.3",
   "type": "prerequisite",
   "why": "Problems where \"remainders must be interpreted\".",
   "source": "ccss",
   "where": "4.OA.3"
  },
  {
   "from": "p:4:4.OA.2",
   "to": "p:4:4.OA.3",
   "type": "related",
   "why": "Both are multiplicative word-problem work.",
   "source": "prog-oa",
   "where": "Grade 4"
  },
  {
   "from": "md-facts",
   "to": "p:4:4.OA.4",
   "type": "cross-grade",
   "why": "Factor pairs and multiples within 100 come from known products.",
   "source": "ccss",
   "where": "4.OA.4"
  },
  {
   "from": "md-patterns",
   "to": "p:4:4.OA.5",
   "type": "cross-grade",
   "why": "Generating patterns from a rule extends 3.OA.9.",
   "source": "ccss",
   "where": "4.OA.5"
  },
  {
   "from": "p:4:4.OA.4",
   "to": "p:4:4.OA.5",
   "type": "related",
   "why": "4.OA.5 explains pattern features (odd and even terms) using multiples.",
   "source": "ccss",
   "where": "4.OA.5"
  },
  {
   "from": "ge-lines-angles",
   "to": "g4-angles",
   "type": "cross-grade",
   "why": "An angle must be recognised as a figure before it is measured.",
   "source": "prog-gm",
   "where": "Grade 4 (angle measure)"
  },
  {
   "from": "fr-unit",
   "to": "g4-angles",
   "type": "cross-grade",
   "why": "A one-degree angle turns through 1/360 of a circle, a unit fraction.",
   "source": "ccss",
   "where": "4.MD.5"
  },
  {
   "from": "g4-angles",
   "to": "p:4:4.MD.7",
   "type": "prerequisite",
   "why": "Angle measure is additive.",
   "source": "ccss",
   "where": "4.MD.7"
  },
  {
   "from": "ge-lines-angles",
   "to": "p:4:4.G.2",
   "type": "cross-grade",
   "why": "Classifying by parallel and perpendicular lines and angle types uses 4.G.1 vocabulary.",
   "source": "prog-g",
   "where": "Grade 4"
  },
  {
   "from": "ge-shapes",
   "to": "p:4:4.G.3",
   "type": "cross-grade",
   "why": "Lines of symmetry are a new attribute of shapes.",
   "source": "prog-g",
   "where": "Grade 4"
  },
  {
   "from": "me-length",
   "to": "p:4:4.MD.1",
   "type": "related",
   "why": "Relative sizes of units build on measuring with two units (Grade 2).",
   "source": "prog-gm",
   "where": "Grade 4"
  },
  {
   "from": "mass-volume",
   "to": "p:4:4.MD.1",
   "type": "cross-grade",
   "why": "Units include kg, g, l and ml.",
   "source": "ccss",
   "where": "4.MD.1"
  },
  {
   "from": "p:4:4.OA.2",
   "to": "p:4:4.MD.1",
   "type": "prerequisite",
   "why": "A larger unit is expressed as a multiple of a smaller one (1 ft is 12 times 1 in).",
   "source": "ccss",
   "where": "4.MD.1"
  },
  {
   "from": "p:4:4.MD.1",
   "to": "g5-convert",
   "type": "related",
   "why": "Same standard (g5-convert covers 4.MD.1 and 5.MD.1).",
   "source": "ccss",
   "where": "4.MD.1, 5.MD.1"
  },
  {
   "from": "ge-area-multiply",
   "to": "p:4:4.MD.3",
   "type": "cross-grade",
   "why": "Area formula for rectangles generalises 3.MD.7.",
   "source": "ccss",
   "where": "4.MD.3"
  },
  {
   "from": "ge-perimeter",
   "to": "p:4:4.MD.3",
   "type": "cross-grade",
   "why": "Perimeter formula generalises 3.MD.8.",
   "source": "ccss",
   "where": "4.MD.3"
  },
  {
   "from": "da-lineplots",
   "to": "p:4:4.MD.4",
   "type": "cross-grade",
   "why": "Line plots extend to eighths and are used to solve problems.",
   "source": "prog-md",
   "where": "Measurement Data, Grade 4"
  },
  {
   "from": "g4-frac-add",
   "to": "p:4:4.MD.4",
   "type": "prerequisite",
   "why": "Problems add and subtract fractions read from line plots.",
   "source": "ccss",
   "where": "4.MD.4"
  },
  {
   "from": "p:4:4.MD.4",
   "to": "g5-lineplots",
   "type": "related",
   "why": "Same standard (g5-lineplots covers 4.MD.4 and 5.MD.2).",
   "source": "ccss",
   "where": "4.MD.4, 5.MD.2"
  },
  {
   "from": "g4-place-value",
   "to": "p:5:5.NBT.2",
   "type": "cross-grade",
   "why": "Patterns in zeros when multiplying by powers of 10 follow from the ten-times relationship.",
   "source": "prog-nbt",
   "where": "Grade 5"
  },
  {
   "from": "p:5:5.NBT.2",
   "to": "g5-decimals",
   "type": "related",
   "why": "Same cluster: place value for decimals and powers of ten.",
   "source": "ccss",
   "where": "5.NBT.1-3"
  },
  {
   "from": "p:4:4.NF.6",
   "to": "g5-decimals",
   "type": "cross-grade",
   "why": "Decimal notation for tenths and hundredths comes first; Grade 5 extends to thousandths.",
   "source": "prog-nf",
   "where": "Grade 4 (decimal notation) → Grade 5 NBT"
  },
  {
   "from": "g4-place-value",
   "to": "g5-decimals",
   "type": "cross-grade",
   "why": "The ten-times relationship is extended to the right of the decimal point.",
   "source": "ccss",
   "where": "5.NBT.1"
  },
  {
   "from": "g5-decimals",
   "to": "g5-dec-add",
   "type": "prerequisite",
   "why": "Add like units: tenths with tenths, hundredths with hundredths.",
   "source": "prog-nbt",
   "where": "Grade 5"
  },
  {
   "from": "p:4:4.NBT.4",
   "to": "g5-dec-add",
   "type": "cross-grade",
   "why": "Decimal addition and subtraction extend the whole-number algorithm.",
   "source": "prog-nbt",
   "where": "Grade 5"
  },
  {
   "from": "me-money",
   "to": "g5-dec-add",
   "type": "related",
   "why": "Money amounts are a familiar decimal context.",
   "source": "prog-nbt",
   "where": "Grade 5"
  },
  {
   "from": "g4-mult",
   "to": "p:5:5.NBT.5",
   "type": "cross-grade",
   "why": "The standard algorithm is a compact record of partial products.",
   "source": "prog-nbt",
   "where": "Grade 5"
  },
  {
   "from": "g4-divide",
   "to": "p:5:5.NBT.6",
   "type": "cross-grade",
   "why": "Extends 4.NBT.6 to two-digit divisors.",
   "source": "ccss",
   "where": "5.NBT.6"
  },
  {
   "from": "p:5:5.NBT.5",
   "to": "p:5:5.NBT.6",
   "type": "related",
   "why": "Division by two-digit numbers uses multi-digit products.",
   "source": "prog-nbt",
   "where": "Grade 5"
  },
  {
   "from": "p:5:5.NBT.2",
   "to": "g5-dec-mult",
   "type": "prerequisite",
   "why": "Placing the point uses multiplying and dividing by powers of 10.",
   "source": "ccss",
   "where": "5.NBT.7"
  },
  {
   "from": "p:5:5.NBT.5",
   "to": "g5-dec-mult",
   "type": "prerequisite",
   "why": "Decimal multiplication extends whole-number multiplication.",
   "source": "prog-nbt",
   "where": "Grade 5"
  },
  {
   "from": "p:5:5.NBT.6",
   "to": "g5-dec-mult",
   "type": "prerequisite",
   "why": "Decimal division extends whole-number division.",
   "source": "prog-nbt",
   "where": "Grade 5"
  },
  {
   "from": "g5-dec-add",
   "to": "g5-dec-mult",
   "type": "related",
   "why": "Same standard.",
   "source": "ccss",
   "where": "5.NBT.7"
  },
  {
   "from": "g4-frac-equiv",
   "to": "g5-frac-add",
   "type": "cross-grade",
   "why": "Unlike denominators are replaced by equivalent fractions.",
   "source": "ccss",
   "where": "5.NF.1"
  },
  {
   "from": "g4-frac-add",
   "to": "g5-frac-add",
   "type": "cross-grade",
   "why": "Once the units match, adding is the Grade 4 like-denominator case.",
   "source": "prog-nf",
   "where": "Grade 5"
  },
  {
   "from": "p:4:4.NF.4",
   "to": "g5-frac-mult",
   "type": "cross-grade",
   "why": "5.NF.4 \"apply and extend previous understandings of multiplication to multiply a fraction or whole number by a fraction\" (4.NF.4).",
   "source": "ccss",
   "where": "5.NF.4"
  },
  {
   "from": "ge-area-multiply",
   "to": "g5-frac-mult",
   "type": "cross-grade",
   "why": "Area of a rectangle with fractional side lengths.",
   "source": "ccss",
   "where": "5.NF.4b"
  },
  {
   "from": "g5-frac-mult",
   "to": "p:5:5.NF.5",
   "type": "prerequisite",
   "why": "Multiplication as scaling interprets the size of a product.",
   "source": "prog-nf",
   "where": "Grade 5"
  },
  {
   "from": "p:4:4.OA.2",
   "to": "p:5:5.NF.5",
   "type": "related",
   "why": "Scaling generalises \"times as much\" comparison.",
   "source": "prog-nf",
   "where": "Grade 5"
  },
  {
   "from": "g5-frac-mult",
   "to": "p:5:5.NF.6",
   "type": "prerequisite",
   "why": "Real-world problems with fraction multiplication.",
   "source": "ccss",
   "where": "5.NF.6"
  },
  {
   "from": "g5-frac-mult",
   "to": "g5-frac-div",
   "type": "prerequisite",
   "why": "Unit fraction division is justified with the relationship to multiplication.",
   "source": "ccss",
   "where": "5.NF.7a"
  },
  {
   "from": "md-related",
   "to": "g5-frac-div",
   "type": "cross-grade",
   "why": "5.NF.7: \"apply and extend previous understandings of division\".",
   "source": "ccss",
   "where": "5.NF.7"
  },
  {
   "from": "md-share",
   "to": "g5-frac-div",
   "type": "related",
   "why": "a/b = a ÷ b is shown by sharing a wholes among b.",
   "source": "prog-nf",
   "where": "Grade 5 (5.NF.3)"
  },
  {
   "from": "g5-frac-mult",
   "to": "g5-dec-mult",
   "type": "related",
   "why": "Tenths times tenths are hundredths, the fraction view of decimal products.",
   "source": "prog-nf",
   "where": "Grade 5"
  },
  {
   "from": "md-twostep",
   "to": "p:5:5.OA.1",
   "type": "cross-grade",
   "why": "Brackets make explicit the order of operations used in two-step expressions.",
   "source": "prog-oa",
   "where": "Grade 5"
  },
  {
   "from": "p:4:4.OA.5",
   "to": "p:5:5.OA.3",
   "type": "cross-grade",
   "why": "Two related patterns extend single-rule patterns.",
   "source": "prog-oa",
   "where": "Grade 5"
  },
  {
   "from": "g5-coord",
   "to": "p:5:5.OA.3",
   "type": "prerequisite",
   "why": "Ordered pairs from two patterns are graphed on a coordinate plane.",
   "source": "ccss",
   "where": "5.OA.3"
  },
  {
   "from": "me-length-stories",
   "to": "g5-coord",
   "type": "cross-grade",
   "why": "Axes are two number lines.",
   "source": "prog-g",
   "where": "Grade 5 (coordinate plane)"
  },
  {
   "from": "ge-lines-angles",
   "to": "g5-coord",
   "type": "cross-grade",
   "why": "Axes are \"a pair of perpendicular number lines\".",
   "source": "ccss",
   "where": "5.G.1"
  },
  {
   "from": "da-graphs",
   "to": "g5-coord",
   "type": "related",
   "why": "Bar-graph axes are an informal precursor of coordinate axes.",
   "source": "prog-md",
   "where": "Grade 5"
  },
  {
   "from": "p:4:4.G.2",
   "to": "p:5:5.G.4",
   "type": "cross-grade",
   "why": "Hierarchies of 2D figures use the Grade 4 classifications.",
   "source": "prog-g",
   "where": "Grade 5"
  },
  {
   "from": "ge-area-multiply",
   "to": "g5-volume",
   "type": "related",
   "why": "A layer of cubes is an array whose count is the base area.",
   "source": "prog-gm",
   "where": "Grade 5 (volume)"
  },
  {
   "from": "g4-mult",
   "to": "g5-volume",
   "type": "cross-grade",
   "why": "Volume is l × w × h with whole numbers.",
   "source": "ccss",
   "where": "5.MD.5"
  },
  {
   "from": "p:4:4.MD.1",
   "to": "g5-convert",
   "type": "cross-grade",
   "why": "Extends conversions to multi-step problems within a system.",
   "source": "ccss",
   "where": "5.MD.1"
  },
  {
   "from": "p:5:5.NBT.2",
   "to": "g5-convert",
   "type": "prerequisite",
   "why": "Metric conversions multiply or divide by powers of 10.",
   "source": "prog-nbt",
   "where": "Grade 5"
  },
  {
   "from": "p:4:4.MD.4",
   "to": "g5-lineplots",
   "type": "cross-grade",
   "why": "Line plots with fractions extend Grade 4.",
   "source": "prog-md",
   "where": "Measurement Data, Grade 5"
  },
  {
   "from": "g5-frac-add",
   "to": "g5-lineplots",
   "type": "prerequisite",
   "why": "Problems use Grade 5 fraction operations.",
   "source": "ccss",
   "where": "5.MD.2"
  },
  {
   "from": "p:4:4.OA.2",
   "to": "g6-ratios",
   "type": "cross-grade",
   "why": "Ratio reasoning builds on multiplicative comparison.",
   "source": "prog-rp",
   "where": "Grade 6 (introduction)"
  },
  {
   "from": "p:5:5.OA.3",
   "to": "g6-ratios",
   "type": "cross-grade",
   "why": "Ratio tables extend generating two related numerical patterns.",
   "source": "prog-rp",
   "where": "Grade 6 (ratio tables)"
  },
  {
   "from": "g6-ratios",
   "to": "p:6:6.RP.2",
   "type": "prerequisite",
   "why": "A unit rate a/b comes from a ratio a:b.",
   "source": "prog-rp",
   "where": "Grade 6 (unit rates)"
  },
  {
   "from": "g5-frac-div",
   "to": "p:6:6.RP.2",
   "type": "cross-grade",
   "why": "a/b is interpreted as a ÷ b.",
   "source": "prog-rp",
   "where": "Grade 6 (unit rates)"
  },
  {
   "from": "p:6:6.RP.2",
   "to": "p:6:6.RP.3c",
   "type": "prerequisite",
   "why": "A percent is a rate per 100.",
   "source": "prog-rp",
   "where": "Grade 6 (percent)"
  },
  {
   "from": "p:4:4.NF.6",
   "to": "p:6:6.RP.3c",
   "type": "cross-grade",
   "why": "Percents connect to hundredths.",
   "source": "prog-rp",
   "where": "Grade 6 (percent)"
  },
  {
   "from": "g5-frac-div",
   "to": "g6-frac-div",
   "type": "cross-grade",
   "why": "6.NS.1 \"apply and extend previous understandings of multiplication and division to divide fractions by fractions\".",
   "source": "ccss",
   "where": "6.NS.1"
  },
  {
   "from": "g5-dec-mult",
   "to": "p:6:6.NS.3",
   "type": "cross-grade",
   "why": "Fluency with the standard algorithms for decimals completes Grade 5 decimal operations.",
   "source": "prog-ns",
   "where": "Grade 6"
  },
  {
   "from": "p:4:4.OA.4",
   "to": "p:6:6.NS.4",
   "type": "cross-grade",
   "why": "GCF and LCM use factors and multiples.",
   "source": "prog-ns",
   "where": "Grade 6"
  },
  {
   "from": "g5-frac-add",
   "to": "p:6:6.NS.4",
   "type": "related",
   "why": "Common multiples give common denominators.",
   "source": "prog-ns",
   "where": "Grade 6"
  },
  {
   "from": "fr-line",
   "to": "p:6:6.NS.7",
   "type": "cross-grade",
   "why": "Rational numbers extend the number line to the left of 0.",
   "source": "prog-ns",
   "where": "Grade 6"
  },
  {
   "from": "g5-coord",
   "to": "p:6:6.NS.8",
   "type": "cross-grade",
   "why": "Extends the first-quadrant plane to four quadrants.",
   "source": "ccss",
   "where": "6.NS.8"
  },
  {
   "from": "p:6:6.NS.7",
   "to": "p:6:6.NS.8",
   "type": "prerequisite",
   "why": "Coordinates can be negative; distance uses absolute value.",
   "source": "ccss",
   "where": "6.NS.6, 6.NS.8"
  },
  {
   "from": "p:5:5.NBT.2",
   "to": "p:6:6.EE.1",
   "type": "cross-grade",
   "why": "Whole-number exponents generalise powers of 10.",
   "source": "prog-ee",
   "where": "Grade 6"
  },
  {
   "from": "p:5:5.OA.1",
   "to": "p:6:6.EE.3",
   "type": "cross-grade",
   "why": "Expressions with variables extend numerical expressions.",
   "source": "prog-ee",
   "where": "Grade 6"
  },
  {
   "from": "md-properties",
   "to": "p:6:6.EE.3",
   "type": "cross-grade",
   "why": "\"Apply the properties of operations to generate equivalent expressions.\"",
   "source": "ccss",
   "where": "6.EE.3"
  },
  {
   "from": "p:6:6.EE.3",
   "to": "p:6:6.EE.7",
   "type": "prerequisite",
   "why": "Equations relate two expressions.",
   "source": "prog-ee",
   "where": "Grade 6"
  },
  {
   "from": "as-equal",
   "to": "p:6:6.EE.7",
   "type": "cross-grade",
   "why": "Solving means finding values that make the equation true, which needs the balance meaning of =.",
   "source": "prog-ee",
   "where": "Grade 6 (equations)"
  },
  {
   "from": "p:6:6.EE.7",
   "to": "p:6:6.EE.8",
   "type": "prerequisite",
   "why": "x > c inequalities follow equations.",
   "source": "ccss",
   "where": "6.EE.8"
  },
  {
   "from": "p:6:6.NS.7",
   "to": "p:6:6.EE.8",
   "type": "prerequisite",
   "why": "Solutions are shown on number lines and include ordering.",
   "source": "ccss",
   "where": "6.EE.8"
  },
  {
   "from": "p:6:6.EE.3",
   "to": "p:6:6.EE.9",
   "type": "prerequisite",
   "why": "Variables represent quantities that change together.",
   "source": "prog-ee",
   "where": "Grade 6"
  },
  {
   "from": "g6-ratios",
   "to": "p:6:6.EE.9",
   "type": "related",
   "why": "Ratio tables are an example of dependent and independent quantities.",
   "source": "prog-ee",
   "where": "Grade 6"
  },
  {
   "from": "p:4:4.MD.3",
   "to": "p:6:6.G.1",
   "type": "cross-grade",
   "why": "Triangle and polygon areas come from rectangles by composing and decomposing.",
   "source": "prog-g",
   "where": "Grade 6"
  },
  {
   "from": "p:6:6.G.1",
   "to": "p:6:6.G.4",
   "type": "prerequisite",
   "why": "Surface area adds the areas of the faces of a net.",
   "source": "ccss",
   "where": "6.G.4"
  },
  {
   "from": "g5-volume",
   "to": "p:6:6.G.2",
   "type": "cross-grade",
   "why": "Extends packing with unit cubes to fractional edges.",
   "source": "ccss",
   "where": "6.G.2"
  },
  {
   "from": "g5-frac-mult",
   "to": "p:6:6.G.2",
   "type": "cross-grade",
   "why": "Edges are fractions, so V = l w h multiplies fractions.",
   "source": "ccss",
   "where": "6.G.2"
  },
  {
   "from": "p:6:6.G.4",
   "to": "p:6:6.G.2",
   "type": "related",
   "why": "Both work with right rectangular prisms.",
   "source": "prog-g",
   "where": "Grade 6"
  },
  {
   "from": "g5-lineplots",
   "to": "p:6:6.SP.4",
   "type": "cross-grade",
   "why": "Dot plots extend line plots.",
   "source": "prog-sp",
   "where": "Grade 6"
  },
  {
   "from": "p:6:6.SP.4",
   "to": "p:6:6.SP.5",
   "type": "prerequisite",
   "why": "Centre and spread summarise a displayed distribution.",
   "source": "prog-sp",
   "where": "Grade 6"
  },
  {
   "from": "p:6:6.NS.7",
   "to": "g7-integers",
   "type": "cross-grade",
   "why": "7.NS.1 adds and subtracts rational numbers on a number line, building on 6.NS.5-7.",
   "source": "ccss",
   "where": "7.NS.1"
  },
  {
   "from": "g7-integers",
   "to": "p:7:7.NS.2",
   "type": "prerequisite",
   "why": "Multiplication of signed numbers is required to keep the properties working.",
   "source": "prog-ns",
   "where": "Grade 7"
  },
  {
   "from": "p:7:7.NS.2",
   "to": "p:7:7.NS.2d",
   "type": "prerequisite",
   "why": "Convert a rational number to a decimal by long division.",
   "source": "ccss",
   "where": "7.NS.2d"
  },
  {
   "from": "g5-frac-div",
   "to": "p:7:7.NS.2d",
   "type": "cross-grade",
   "why": "A fraction is a quotient.",
   "source": "prog-ns",
   "where": "Grade 7"
  },
  {
   "from": "p:7:7.NS.2",
   "to": "p:7:7.NS.3",
   "type": "prerequisite",
   "why": "Problems with the four operations on rational numbers.",
   "source": "ccss",
   "where": "7.NS.3"
  },
  {
   "from": "p:6:6.RP.2",
   "to": "p:7:7.RP.2",
   "type": "cross-grade",
   "why": "The constant of proportionality is a unit rate.",
   "source": "prog-rp",
   "where": "Grade 7"
  },
  {
   "from": "p:6:6.EE.9",
   "to": "p:7:7.RP.2",
   "type": "related",
   "why": "Equations y = kx relate dependent and independent variables.",
   "source": "prog-ee",
   "where": "Grade 7"
  },
  {
   "from": "p:7:7.RP.2",
   "to": "p:7:7.RP.3",
   "type": "prerequisite",
   "why": "Multistep ratio and percent problems use proportional relationships.",
   "source": "prog-rp",
   "where": "Grade 7"
  },
  {
   "from": "p:6:6.RP.3c",
   "to": "p:7:7.RP.3",
   "type": "cross-grade",
   "why": "Percent change extends Grade 6 percents.",
   "source": "prog-rp",
   "where": "Grade 7"
  },
  {
   "from": "p:6:6.EE.3",
   "to": "p:7:7.EE.1",
   "type": "cross-grade",
   "why": "Equivalent expressions extend to rational coefficients.",
   "source": "prog-ee",
   "where": "Grade 7"
  },
  {
   "from": "g7-integers",
   "to": "p:7:7.EE.1",
   "type": "prerequisite",
   "why": "Coefficients include negative rational numbers.",
   "source": "ccss",
   "where": "7.EE.1"
  },
  {
   "from": "p:6:6.EE.7",
   "to": "p:7:7.EE.4a",
   "type": "cross-grade",
   "why": "px + q = r extends one-step equations.",
   "source": "prog-ee",
   "where": "Grade 7"
  },
  {
   "from": "p:7:7.EE.1",
   "to": "p:7:7.EE.4a",
   "type": "prerequisite",
   "why": "Rewriting expressions supports solving.",
   "source": "prog-ee",
   "where": "Grade 7"
  },
  {
   "from": "p:7:7.NS.3",
   "to": "p:7:7.EE.4a",
   "type": "prerequisite",
   "why": "Solutions involve rational number arithmetic.",
   "source": "ccss",
   "where": "7.EE.3-4"
  },
  {
   "from": "p:7:7.EE.4a",
   "to": "p:7:7.EE.4b",
   "type": "prerequisite",
   "why": "Two-step inequalities follow two-step equations.",
   "source": "ccss",
   "where": "7.EE.4b"
  },
  {
   "from": "p:6:6.EE.8",
   "to": "p:7:7.EE.4b",
   "type": "cross-grade",
   "why": "Extends x > c inequalities.",
   "source": "ccss",
   "where": "7.EE.4b"
  },
  {
   "from": "p:7:7.RP.2",
   "to": "p:7:7.G.1",
   "type": "prerequisite",
   "why": "A scale drawing is a proportional relationship between lengths.",
   "source": "prog-rp",
   "where": "Grade 7 (scale drawings)"
  },
  {
   "from": "p:6:6.G.1",
   "to": "p:7:7.G.4",
   "type": "cross-grade",
   "why": "The circle area formula is justified by rearranging a circle into a near-parallelogram.",
   "source": "prog-g",
   "where": "Grade 6 → Grade 7"
  },
  {
   "from": "p:7:7.RP.2",
   "to": "p:7:7.G.4",
   "type": "prerequisite",
   "why": "pi is the constant of proportionality between circumference and diameter.",
   "source": "prog-rp",
   "where": "Grade 7"
  },
  {
   "from": "p:4:4.MD.7",
   "to": "p:7:7.G.5",
   "type": "cross-grade",
   "why": "Supplementary, complementary and adjacent angles use additive angle measure.",
   "source": "ccss",
   "where": "7.G.5"
  },
  {
   "from": "p:7:7.EE.4a",
   "to": "p:7:7.G.5",
   "type": "prerequisite",
   "why": "\"Write and solve simple equations for an unknown angle.\"",
   "source": "ccss",
   "where": "7.G.5"
  },
  {
   "from": "p:6:6.G.4",
   "to": "p:7:7.G.6",
   "type": "cross-grade",
   "why": "Surface area problems extend nets.",
   "source": "ccss",
   "where": "7.G.6"
  },
  {
   "from": "p:6:6.G.2",
   "to": "p:7:7.G.6",
   "type": "cross-grade",
   "why": "Volume problems extend Grade 6 prisms.",
   "source": "ccss",
   "where": "7.G.6"
  },
  {
   "from": "p:7:7.G.4",
   "to": "p:7:7.G.6",
   "type": "related",
   "why": "Both are area and measurement problem solving.",
   "source": "ccss",
   "where": "7.G.4, 7.G.6"
  },
  {
   "from": "p:6:6.SP.5",
   "to": "p:7:7.SP.1",
   "type": "cross-grade",
   "why": "Sampling variability is judged with Grade 6 measures of centre and spread.",
   "source": "prog-sp",
   "where": "Grade 7"
  },
  {
   "from": "p:7:7.SP.1",
   "to": "p:7:7.SP.3",
   "type": "prerequisite",
   "why": "Comparing populations draws on samples.",
   "source": "prog-sp",
   "where": "Grade 7"
  },
  {
   "from": "p:6:6.SP.5",
   "to": "p:7:7.SP.3",
   "type": "related",
   "why": "Overlap is measured as a multiple of the MAD.",
   "source": "ccss",
   "where": "7.SP.3"
  },
  {
   "from": "p:6:6.RP.3c",
   "to": "p:7:7.SP.7",
   "type": "cross-grade",
   "why": "Probability is a number from 0 to 1, written as a fraction, decimal or percent.",
   "source": "prog-sp",
   "where": "Grade 7 (probability)"
  },
  {
   "from": "p:7:7.SP.1",
   "to": "p:7:7.SP.7",
   "type": "related",
   "why": "Simulation links sampling and probability.",
   "source": "prog-sp",
   "where": "Grade 7"
  },
  {
   "from": "p:7:7.NS.2d",
   "to": "p:8:8.NS.1",
   "type": "cross-grade",
   "why": "Rational numbers have repeating decimals; others are irrational.",
   "source": "ccss",
   "where": "8.NS.1"
  },
  {
   "from": "p:8:8.EE.2",
   "to": "p:8:8.NS.1",
   "type": "related",
   "why": "\"Know that √2 is irrational.\"",
   "source": "ccss",
   "where": "8.EE.2"
  },
  {
   "from": "p:6:6.EE.1",
   "to": "p:8:8.EE.1",
   "type": "cross-grade",
   "why": "Integer exponents extend whole-number exponents.",
   "source": "prog-ee",
   "where": "Grade 8"
  },
  {
   "from": "p:7:7.NS.2",
   "to": "p:8:8.EE.1",
   "type": "cross-grade",
   "why": "Negative exponents use division and signed numbers.",
   "source": "prog-ee",
   "where": "Grade 8"
  },
  {
   "from": "p:6:6.EE.1",
   "to": "p:8:8.EE.2",
   "type": "cross-grade",
   "why": "Square and cube roots undo squares and cubes.",
   "source": "prog-ee",
   "where": "Grade 8"
  },
  {
   "from": "p:8:8.EE.1",
   "to": "p:8:8.EE.2",
   "type": "related",
   "why": "Same cluster on exponents and roots.",
   "source": "prog-ee",
   "where": "Grade 8"
  },
  {
   "from": "p:8:8.EE.1",
   "to": "p:8:8.EE.4",
   "type": "prerequisite",
   "why": "Scientific notation uses integer powers of 10.",
   "source": "ccss",
   "where": "8.EE.3-4"
  },
  {
   "from": "p:7:7.EE.4a",
   "to": "p:8:8.EE.7",
   "type": "cross-grade",
   "why": "Equations with variables on both sides extend two-step equations.",
   "source": "prog-ee",
   "where": "Grade 8"
  },
  {
   "from": "p:8:8.EE.7",
   "to": "p:8:8.EE.8",
   "type": "prerequisite",
   "why": "Systems are solved algebraically by reducing to one-variable equations.",
   "source": "prog-ee",
   "where": "Grade 8"
  },
  {
   "from": "g8-slope",
   "to": "p:8:8.EE.8",
   "type": "prerequisite",
   "why": "A solution is the intersection of two graphed lines.",
   "source": "ccss",
   "where": "8.EE.8a"
  },
  {
   "from": "p:7:7.RP.2",
   "to": "g8-slope",
   "type": "cross-grade",
   "why": "8.EE.5 graphs proportional relationships and reads the unit rate as slope.",
   "source": "prog-ee",
   "where": "Grade 8 (proportional relationships, lines and linear equations)"
  },
  {
   "from": "p:6:6.NS.8",
   "to": "g8-slope",
   "type": "cross-grade",
   "why": "Lines are graphed through all four quadrants.",
   "source": "ccss",
   "where": "8.EE.6"
  },
  {
   "from": "g7-integers",
   "to": "g8-slope",
   "type": "related",
   "why": "Negative slopes and intercepts use signed numbers.",
   "source": "prog-ee",
   "where": "Grade 8"
  },
  {
   "from": "p:6:6.EE.9",
   "to": "p:8:8.F.1",
   "type": "cross-grade",
   "why": "A function is a rule assigning one output to each input, formalising dependent and independent variables.",
   "source": "prog-f",
   "where": "Grade 8"
  },
  {
   "from": "g8-slope",
   "to": "p:8:8.F.1",
   "type": "related",
   "why": "Linear equations are the first family of functions.",
   "source": "prog-f",
   "where": "Grade 8"
  },
  {
   "from": "p:8:8.F.1",
   "to": "p:8:8.F.4",
   "type": "prerequisite",
   "why": "Construct a function to model a linear relationship.",
   "source": "ccss",
   "where": "8.F.4"
  },
  {
   "from": "g8-slope",
   "to": "p:8:8.F.4",
   "type": "prerequisite",
   "why": "Rate of change and initial value are slope and intercept.",
   "source": "ccss",
   "where": "8.F.4"
  },
  {
   "from": "p:6:6.NS.8",
   "to": "p:8:8.G.3",
   "type": "cross-grade",
   "why": "Effects of transformations are described with coordinates.",
   "source": "ccss",
   "where": "8.G.3"
  },
  {
   "from": "p:7:7.G.1",
   "to": "p:8:8.G.3",
   "type": "cross-grade",
   "why": "Dilations formalise scale drawings.",
   "source": "prog-g",
   "where": "Grade 7 → Grade 8"
  },
  {
   "from": "p:7:7.G.5",
   "to": "p:8:8.G.5",
   "type": "cross-grade",
   "why": "Angle facts extend to triangles and parallel lines.",
   "source": "ccss",
   "where": "8.G.5"
  },
  {
   "from": "p:8:8.G.3",
   "to": "p:8:8.G.5",
   "type": "prerequisite",
   "why": "Informal arguments use transformations (for example translating angles along a transversal).",
   "source": "ccss",
   "where": "8.G.5"
  },
  {
   "from": "p:8:8.EE.2",
   "to": "p:8:8.G.7",
   "type": "prerequisite",
   "why": "Finding a side needs square roots.",
   "source": "ccss",
   "where": "8.G.7"
  },
  {
   "from": "p:6:6.G.1",
   "to": "p:8:8.G.7",
   "type": "cross-grade",
   "why": "The proof compares areas of squares.",
   "source": "ccss",
   "where": "8.G.6"
  },
  {
   "from": "p:7:7.G.4",
   "to": "p:8:8.G.9",
   "type": "cross-grade",
   "why": "Cylinder volume uses circle area.",
   "source": "ccss",
   "where": "8.G.9"
  },
  {
   "from": "p:7:7.G.6",
   "to": "p:8:8.G.9",
   "type": "cross-grade",
   "why": "Extends volume problems to curved solids.",
   "source": "ccss",
   "where": "8.G.9"
  },
  {
   "from": "g8-slope",
   "to": "p:8:8.SP.2",
   "type": "prerequisite",
   "why": "A line of fit is a linear model.",
   "source": "prog-sp",
   "where": "Grade 8"
  },
  {
   "from": "p:8:8.F.4",
   "to": "p:8:8.SP.2",
   "type": "related",
   "why": "Modelling with linear functions and fitting lines to data go together.",
   "source": "prog-sp",
   "where": "Grade 8"
  },
  {
   "from": "p:6:6.RP.3c",
   "to": "p:8:8.SP.4",
   "type": "cross-grade",
   "why": "Two-way tables use relative frequencies (ratios, percents).",
   "source": "prog-sp",
   "where": "Grade 8"
  },
  {
   "from": "p:8:8.EE.7",
   "to": "g9-equations",
   "type": "cross-grade",
   "why": "A-REI.3 extends the Grade 8 solving of linear equations to literal coefficients and fluency.",
   "source": "prog-alg",
   "where": "Reasoning with equations and inequalities"
  },
  {
   "from": "g9-equations",
   "to": "p:9:A-CED.4",
   "type": "prerequisite",
   "why": "Rearrange formulas \"using the same reasoning as in solving equations\".",
   "source": "ccss",
   "where": "A-CED.4"
  },
  {
   "from": "g9-equations",
   "to": "p:9:A-REI.3",
   "type": "prerequisite",
   "why": "Linear equations and inequalities are solved together.",
   "source": "ccss",
   "where": "A-REI.3"
  },
  {
   "from": "p:7:7.EE.4b",
   "to": "p:9:A-REI.3",
   "type": "cross-grade",
   "why": "Extends Grade 7 two-step inequalities.",
   "source": "prog-alg",
   "where": "Reasoning with equations and inequalities"
  },
  {
   "from": "p:8:8.EE.8",
   "to": "p:9:A-REI.6",
   "type": "extension",
   "why": "Systems are revisited with more methods and justification.",
   "source": "prog-alg",
   "where": "Reasoning with equations and inequalities"
  },
  {
   "from": "p:8:8.EE.8",
   "to": "p:9:A-REI.6",
   "type": "cross-grade",
   "why": "Grade 8 systems are the direct predecessor.",
   "source": "ccss",
   "where": "8.EE.8 → A-REI.6"
  },
  {
   "from": "p:9:A-REI.3",
   "to": "p:9:A-REI.12",
   "type": "prerequisite",
   "why": "Half-planes are the 2-variable form of inequalities.",
   "source": "ccss",
   "where": "A-REI.12"
  },
  {
   "from": "p:9:A-REI.6",
   "to": "p:9:A-REI.12",
   "type": "prerequisite",
   "why": "The solution set is the intersection of regions, as in systems.",
   "source": "ccss",
   "where": "A-REI.12"
  },
  {
   "from": "p:8:8.F.1",
   "to": "p:9:F-IF.2",
   "type": "cross-grade",
   "why": "Function notation names the Grade 8 function concept.",
   "source": "prog-f",
   "where": "High School, Interpreting functions"
  },
  {
   "from": "p:9:F-IF.2",
   "to": "p:9:F-IF.6",
   "type": "prerequisite",
   "why": "Average rate of change uses function values.",
   "source": "ccss",
   "where": "F-IF.6"
  },
  {
   "from": "g8-slope",
   "to": "p:9:F-IF.6",
   "type": "cross-grade",
   "why": "Average rate of change generalises slope.",
   "source": "prog-f",
   "where": "High School"
  },
  {
   "from": "p:9:F-IF.2",
   "to": "p:9:F-BF.2",
   "type": "prerequisite",
   "why": "Sequences are functions on the integers.",
   "source": "ccss",
   "where": "F-IF.3, F-BF.2"
  },
  {
   "from": "p:9:F-IF.6",
   "to": "p:9:F-LE.1",
   "type": "prerequisite",
   "why": "Linear functions grow by equal differences over equal intervals.",
   "source": "ccss",
   "where": "F-LE.1a"
  },
  {
   "from": "p:9:F-BF.2",
   "to": "p:9:F-LE.1",
   "type": "prerequisite",
   "why": "Arithmetic and geometric sequences are the discrete linear and exponential cases.",
   "source": "prog-f",
   "where": "High School, Linear and exponential models"
  },
  {
   "from": "p:7:7.SP.3",
   "to": "p:9:S-ID.2",
   "type": "cross-grade",
   "why": "Comparing centre and spread extends Grade 7 comparisons.",
   "source": "prog-hs-sp",
   "where": "Interpreting categorical and quantitative data"
  },
  {
   "from": "p:8:8.SP.2",
   "to": "p:9:S-ID.6",
   "type": "cross-grade",
   "why": "Residuals and correlation formalise informal lines of fit.",
   "source": "prog-hs-sp",
   "where": "Interpreting categorical and quantitative data"
  },
  {
   "from": "p:8:8.G.3",
   "to": "p:9:G-CO.5",
   "type": "cross-grade",
   "why": "Grade 8 transformations are made precise.",
   "source": "ccss",
   "where": "G-CO.2-5"
  },
  {
   "from": "p:9:G-CO.5",
   "to": "p:9:G-CO.7",
   "type": "prerequisite",
   "why": "Congruence is defined by rigid motions.",
   "source": "ccss",
   "where": "G-CO.6-7"
  },
  {
   "from": "g8-slope",
   "to": "p:9:G-GPE.5",
   "type": "cross-grade",
   "why": "Parallel and perpendicular lines are recognised by slope.",
   "source": "ccss",
   "where": "G-GPE.5"
  },
  {
   "from": "p:8:8.G.7",
   "to": "p:9:G-GPE.5",
   "type": "cross-grade",
   "why": "Distance between points uses the Pythagorean theorem.",
   "source": "ccss",
   "where": "8.G.8"
  },
  {
   "from": "g9-equations",
   "to": "p:9:A-REI.3",
   "type": "related",
   "why": "g9-equations and the planned A-REI.3 item share the same standard.",
   "source": "ccss",
   "where": "A-REI.3"
  },
  {
   "from": "p:8:8.EE.1",
   "to": "p:10:N-RN.2",
   "type": "cross-grade",
   "why": "Rational exponents extend the properties of integer exponents.",
   "source": "ccss",
   "where": "N-RN.1"
  },
  {
   "from": "p:8:8.EE.2",
   "to": "p:10:N-RN.2",
   "type": "cross-grade",
   "why": "Radicals are rewritten as rational exponents.",
   "source": "ccss",
   "where": "N-RN.2"
  },
  {
   "from": "p:10:A-REI.4",
   "to": "p:10:N-CN.7",
   "type": "prerequisite",
   "why": "Quadratics with real coefficients may have complex solutions.",
   "source": "ccss",
   "where": "N-CN.7"
  },
  {
   "from": "p:7:7.EE.1",
   "to": "p:10:A-APR.1",
   "type": "cross-grade",
   "why": "Polynomials form a system analogous to the integers; operations extend linear expressions.",
   "source": "ccss",
   "where": "A-APR.1"
  },
  {
   "from": "p:8:8.EE.1",
   "to": "p:10:A-APR.1",
   "type": "cross-grade",
   "why": "Multiplying monomials uses exponent properties.",
   "source": "prog-alg",
   "where": "Arithmetic with polynomials"
  },
  {
   "from": "p:10:A-APR.1",
   "to": "p:10:A-SSE.2",
   "type": "prerequisite",
   "why": "Factoring reverses polynomial multiplication.",
   "source": "prog-alg",
   "where": "Seeing structure in expressions"
  },
  {
   "from": "p:10:A-SSE.2",
   "to": "p:10:A-REI.4",
   "type": "prerequisite",
   "why": "Solve by factoring as appropriate.",
   "source": "ccss",
   "where": "A-REI.4b"
  },
  {
   "from": "p:8:8.EE.2",
   "to": "p:10:A-REI.4",
   "type": "cross-grade",
   "why": "Solve by taking square roots.",
   "source": "ccss",
   "where": "A-REI.4b"
  },
  {
   "from": "p:10:A-SSE.2",
   "to": "g10-rat-expr",
   "type": "prerequisite",
   "why": "Simplifying rational expressions needs factored polynomials.",
   "source": "prog-alg",
   "where": "Arithmetic with polynomials and rational expressions"
  },
  {
   "from": "g5-frac-add",
   "to": "g10-rat-expr",
   "type": "cross-grade",
   "why": "Rational expressions are added \"analogous to the rational numbers\".",
   "source": "ccss",
   "where": "A-APR.7"
  },
  {
   "from": "g10-rat-expr",
   "to": "g10-rat-eq",
   "type": "prerequisite",
   "why": "Clearing denominators uses rational expression structure.",
   "source": "prog-alg",
   "where": "Reasoning with equations and inequalities"
  },
  {
   "from": "p:10:A-REI.4",
   "to": "g10-rat-eq",
   "type": "prerequisite",
   "why": "Clearing denominators often produces quadratics; extraneous solutions are checked.",
   "source": "ccss",
   "where": "A-REI.2"
  },
  {
   "from": "g10-rat-graphs",
   "to": "g10-rat-eq",
   "type": "related",
   "why": "Graphs show solutions and excluded values.",
   "source": "prog-f",
   "where": "High School"
  },
  {
   "from": "p:9:F-IF.6",
   "to": "p:10:F-IF.7a",
   "type": "cross-grade",
   "why": "Key features (intercepts, maxima, rate of change) are read from graphs.",
   "source": "prog-f",
   "where": "High School, Interpreting functions"
  },
  {
   "from": "p:10:A-SSE.2",
   "to": "p:10:F-IF.7a",
   "type": "prerequisite",
   "why": "Zeros come from the factored form.",
   "source": "ccss",
   "where": "F-IF.8a"
  },
  {
   "from": "p:10:F-IF.7a",
   "to": "p:10:F-IF.8a",
   "type": "prerequisite",
   "why": "Vertex form reveals extreme values and symmetry.",
   "source": "ccss",
   "where": "F-IF.8a"
  },
  {
   "from": "p:10:A-REI.4",
   "to": "p:10:F-IF.8a",
   "type": "prerequisite",
   "why": "Completing the square is shared.",
   "source": "ccss",
   "where": "A-REI.4a, F-IF.8a"
  },
  {
   "from": "p:10:F-IF.7a",
   "to": "p:10:F-BF.3",
   "type": "prerequisite",
   "why": "Shifts and stretches are studied on known graphs such as quadratics.",
   "source": "ccss",
   "where": "F-BF.3"
  },
  {
   "from": "p:9:F-IF.2",
   "to": "p:10:F-IF.7b",
   "type": "cross-grade",
   "why": "Piecewise functions are defined with function notation.",
   "source": "ccss",
   "where": "F-IF.7b"
  },
  {
   "from": "p:6:6.NS.7",
   "to": "p:10:F-IF.7b",
   "type": "cross-grade",
   "why": "Absolute value as distance from 0.",
   "source": "ccss",
   "where": "6.NS.7c"
  },
  {
   "from": "p:10:F-IF.7b",
   "to": "p:10:F-BF.3",
   "type": "related",
   "why": "Transformations are often first explored on y = |x|.",
   "source": "ccss",
   "where": "F-BF.3"
  },
  {
   "from": "g10-rat-expr",
   "to": "g10-rat-graphs",
   "type": "prerequisite",
   "why": "Zeros and asymptotes are identified \"when suitable factorizations are available\".",
   "source": "ccss",
   "where": "F-IF.7d"
  },
  {
   "from": "p:10:F-BF.3",
   "to": "g10-rat-graphs",
   "type": "prerequisite",
   "why": "Rational graphs are transformations of y = 1/x.",
   "source": "ccss",
   "where": "F-BF.3"
  },
  {
   "from": "p:9:G-CO.7",
   "to": "p:10:G-SRT.2",
   "type": "cross-grade",
   "why": "Similarity is defined by similarity transformations, extending congruence by rigid motions.",
   "source": "ccss",
   "where": "G-SRT.1-2"
  },
  {
   "from": "p:9:G-CO.7",
   "to": "p:10:G-CO.10",
   "type": "cross-grade",
   "why": "Triangle theorems are proved using congruence.",
   "source": "ccss",
   "where": "G-CO.10"
  },
  {
   "from": "p:8:8.G.5",
   "to": "p:10:G-CO.10",
   "type": "cross-grade",
   "why": "Formal proofs of angle-sum facts argued informally in Grade 8.",
   "source": "ccss",
   "where": "G-CO.10"
  },
  {
   "from": "p:10:G-CO.10",
   "to": "p:10:G-SRT.2",
   "type": "related",
   "why": "Triangle theorems are proved using similarity too.",
   "source": "ccss",
   "where": "G-SRT.4"
  },
  {
   "from": "p:10:G-SRT.2",
   "to": "g10-trig",
   "type": "prerequisite",
   "why": "\"By similarity, side ratios in right triangles are properties of the angles.\"",
   "source": "ccss",
   "where": "G-SRT.6"
  },
  {
   "from": "p:8:8.G.7",
   "to": "g10-trig",
   "type": "cross-grade",
   "why": "\"Use trigonometric ratios and the Pythagorean Theorem to solve right triangles.\"",
   "source": "ccss",
   "where": "G-SRT.8"
  },
  {
   "from": "g9-equations",
   "to": "g10-trig",
   "type": "cross-grade",
   "why": "Finding an unknown side means solving an equation such as tan 30° = x/5.",
   "source": "ccss",
   "where": "G-SRT.8"
  },
  {
   "from": "g8-slope",
   "to": "g10-trig",
   "type": "related",
   "why": "The slope of a line is the tangent of its angle with the horizontal.",
   "source": "ccss",
   "where": "G-SRT.8"
  },
  {
   "from": "p:10:G-CO.10",
   "to": "p:10:G-C.2",
   "type": "prerequisite",
   "why": "Inscribed-angle and chord relationships are proved with triangle theorems.",
   "source": "ccss",
   "where": "G-C.2"
  },
  {
   "from": "p:7:7.G.4",
   "to": "p:10:G-C.2",
   "type": "cross-grade",
   "why": "Circle vocabulary and measurement.",
   "source": "ccss",
   "where": "7.G.4 → G-C"
  },
  {
   "from": "p:8:8.G.9",
   "to": "p:10:G-GMD.3",
   "type": "cross-grade",
   "why": "Volume formulas are justified and used to solve problems.",
   "source": "ccss",
   "where": "G-GMD.1, 3"
  },
  {
   "from": "p:10:G-C.2",
   "to": "p:10:G-GMD.3",
   "type": "related",
   "why": "Informal arguments for circle circumference and area.",
   "source": "ccss",
   "where": "G-GMD.1"
  },
  {
   "from": "me-time",
   "to": "me-money",
   "type": "related",
   "why": "Same cluster.",
   "source": "ccss",
   "where": "Grade 2 cluster \"Work with time and money\" (2.MD.7-8)"
  },
  {
   "from": "me-elapsed",
   "to": "mass-volume",
   "type": "related",
   "why": "Same cluster.",
   "source": "ccss",
   "where": "Grade 3 cluster \"Solve problems involving measurement and estimation of intervals of time, liquid volumes, and masses of objects\" (3.MD.1-2)"
  },
  {
   "from": "da-graphs",
   "to": "da-lineplots",
   "type": "related",
   "why": "Both represent and interpret data (3.MD.3-4).",
   "source": "prog-md",
   "where": "Grade 3"
  },
  {
   "from": "p:4:4.MD.1",
   "to": "p:4:4.MD.3",
   "type": "related",
   "why": "Same cluster.",
   "source": "ccss",
   "where": "Grade 4 cluster \"Solve problems involving measurement and conversion of measurements\" (4.MD.1-3)"
  },
  {
   "from": "p:4:4.MD.7",
   "to": "p:4:4.G.2",
   "type": "related",
   "why": "Shapes are classified by angles of a specified size.",
   "source": "ccss",
   "where": "4.G.2"
  },
  {
   "from": "p:4:4.G.2",
   "to": "p:4:4.G.3",
   "type": "related",
   "why": "Same cluster.",
   "source": "ccss",
   "where": "Grade 4 cluster \"Draw and identify lines and angles, and classify shapes by properties of their lines and angles\" (4.G.1-3)"
  },
  {
   "from": "p:5:5.NF.5",
   "to": "p:5:5.NF.6",
   "type": "related",
   "why": "Same cluster.",
   "source": "ccss",
   "where": "Grade 5 cluster \"Apply and extend previous understandings of multiplication and division to multiply and divide fractions\" (5.NF.3-7)"
  },
  {
   "from": "p:5:5.NF.6",
   "to": "g5-frac-div",
   "type": "related",
   "why": "Same cluster; word problems with fraction multiplication and division.",
   "source": "ccss",
   "where": "Grade 5 cluster 5.NF.3-7"
  },
  {
   "from": "p:6:6.NS.3",
   "to": "p:6:6.NS.4",
   "type": "related",
   "why": "Same cluster.",
   "source": "ccss",
   "where": "Grade 6 cluster \"Compute fluently with multi-digit numbers and find common factors and multiples\" (6.NS.2-4)"
  },
  {
   "from": "p:6:6.EE.1",
   "to": "p:6:6.EE.3",
   "type": "related",
   "why": "Expressions are evaluated including whole-number exponents.",
   "source": "ccss",
   "where": "6.EE.2c"
  },
  {
   "from": "p:8:8.SP.4",
   "to": "p:10:S-CP.4",
   "type": "cross-grade",
   "why": "Two-way frequency tables are used to decide independence and conditional probability.",
   "source": "ccss",
   "where": "S-CP.4"
  },
  {
   "from": "p:7:7.SP.7",
   "to": "p:10:S-CP.4",
   "type": "cross-grade",
   "why": "Builds on Grade 7 probability models.",
   "source": "prog-hs-sp",
   "where": "Conditional probability and the rules of probability"
  }
 ],
 "order": {
  "2|Place value": [
   "pv-bundle",
   "pv-forms",
   "pv-compare",
   "pv-plus10",
   "pv-skip",
   "pv-odd-even"
  ],
  "2|Addition and subtraction": [
   "as-facts20",
   "add-2d",
   "sub-2d",
   "as-stories",
   "as-many",
   "as-models1000"
  ],
  "2|Measurement": [
   "me-length",
   "me-length-stories",
   "me-money",
   "me-time"
  ],
  "2|Geometry": [
   "ge-shapes"
  ],
  "3|Place value": [
   "pv-round"
  ],
  "3|Addition and subtraction": [
   "as-equal",
   "sub-1000",
   "as-algorithm"
  ],
  "3|Multiplication and division": [
   "md-groups",
   "md-share",
   "md-related",
   "md-properties",
   "md-facts",
   "md-tens",
   "md-area-model",
   "md-patterns",
   "md-stories",
   "md-twostep"
  ],
  "3|Fractions": [
   "fr-shares",
   "fr-unit",
   "fr-line",
   "fr-equiv",
   "fr-compare"
  ],
  "3|Measurement": [
   "me-elapsed",
   "mass-volume",
   "me-temperature",
   "me-financial"
  ],
  "3|Data": [
   "da-graphs",
   "da-lineplots"
  ],
  "3|Geometry": [
   "ge-lines-angles",
   "ge-area-tiles",
   "ge-area-multiply",
   "ge-perimeter"
  ],
  "4|Operations and algebraic thinking": [
   "p:4:4.OA.4",
   "p:4:4.OA.5",
   "p:4:4.OA.2",
   "p:4:4.OA.3"
  ],
  "4|Number and operations in base ten": [
   "g4-place-value",
   "p:4:4.NBT.4",
   "g4-mult",
   "g4-divide"
  ],
  "4|Fractions": [
   "g4-frac-equiv",
   "g4-frac-add",
   "p:4:4.NF.6",
   "p:4:4.NF.4"
  ],
  "4|Measurement and geometry": [
   "p:4:4.MD.1",
   "p:4:4.MD.3",
   "p:4:4.MD.4",
   "g4-angles",
   "p:4:4.MD.7",
   "p:4:4.G.2",
   "p:4:4.G.3"
  ],
  "5|Operations and algebraic thinking": [
   "p:5:5.OA.1",
   "p:5:5.OA.3"
  ],
  "5|Number and operations in base ten": [
   "p:5:5.NBT.2",
   "g5-decimals",
   "g5-dec-add",
   "p:5:5.NBT.5",
   "p:5:5.NBT.6",
   "g5-dec-mult"
  ],
  "5|Fractions": [
   "g5-frac-add",
   "g5-frac-mult",
   "p:5:5.NF.5",
   "p:5:5.NF.6",
   "g5-frac-div"
  ],
  "5|Geometry": [
   "g5-coord",
   "p:5:5.G.4"
  ],
  "5|Measurement and data": [
   "g5-convert",
   "g5-lineplots",
   "g5-volume"
  ],
  "6|Ratios and proportional relationships": [
   "g6-ratios",
   "p:6:6.RP.2",
   "p:6:6.RP.3c"
  ],
  "6|The number system": [
   "g6-frac-div",
   "p:6:6.NS.3",
   "p:6:6.NS.4",
   "p:6:6.NS.7",
   "p:6:6.NS.8"
  ],
  "6|Expressions and equations": [
   "p:6:6.EE.1",
   "p:6:6.EE.3",
   "p:6:6.EE.7",
   "p:6:6.EE.8",
   "p:6:6.EE.9"
  ],
  "6|Geometry": [
   "p:6:6.G.1",
   "p:6:6.G.4",
   "p:6:6.G.2"
  ],
  "6|Statistics and probability": [
   "p:6:6.SP.4",
   "p:6:6.SP.5"
  ],
  "7|The number system": [
   "g7-integers",
   "p:7:7.NS.2",
   "p:7:7.NS.2d",
   "p:7:7.NS.3"
  ],
  "7|Ratios and proportional relationships": [
   "p:7:7.RP.2",
   "p:7:7.RP.3"
  ],
  "7|Expressions and equations": [
   "p:7:7.EE.1",
   "p:7:7.EE.4a",
   "p:7:7.EE.4b"
  ],
  "7|Geometry": [
   "p:7:7.G.1",
   "p:7:7.G.4",
   "p:7:7.G.6",
   "p:7:7.G.5"
  ],
  "7|Statistics and probability": [
   "p:7:7.SP.1",
   "p:7:7.SP.3",
   "p:7:7.SP.7"
  ],
  "8|The number system": [
   "p:8:8.NS.1"
  ],
  "8|Expressions and equations": [
   "p:8:8.EE.2",
   "p:8:8.EE.1",
   "p:8:8.EE.4",
   "p:8:8.EE.7",
   "p:8:8.EE.8"
  ],
  "8|Functions": [
   "g8-slope",
   "p:8:8.F.1",
   "p:8:8.F.4"
  ],
  "8|Geometry": [
   "p:8:8.G.3",
   "p:8:8.G.5",
   "p:8:8.G.7",
   "p:8:8.G.9"
  ],
  "8|Statistics and probability": [
   "p:8:8.SP.2",
   "p:8:8.SP.4"
  ],
  "9|Algebra": [
   "g9-equations",
   "p:9:A-CED.4",
   "p:9:A-REI.3",
   "p:9:A-REI.6",
   "p:9:A-REI.12"
  ],
  "9|Functions": [
   "p:9:F-IF.2",
   "p:9:F-IF.6",
   "p:9:F-BF.2",
   "p:9:F-LE.1"
  ],
  "9|Statistics": [
   "p:9:S-ID.2",
   "p:9:S-ID.6"
  ],
  "9|Geometry": [
   "p:9:G-CO.5",
   "p:9:G-CO.7",
   "p:9:G-GPE.5"
  ],
  "10|Number and quantity": [
   "p:10:N-RN.2",
   "p:10:N-CN.7"
  ],
  "10|Algebra": [
   "p:10:A-APR.1",
   "p:10:A-SSE.2",
   "p:10:A-REI.4",
   "g10-rat-expr",
   "g10-rat-eq"
  ],
  "10|Functions": [
   "p:10:F-IF.7a",
   "p:10:F-IF.8a",
   "p:10:F-IF.7b",
   "p:10:F-BF.3",
   "g10-rat-graphs"
  ],
  "10|Statistics and probability": [
   "p:10:S-CP.4"
  ],
  "10|Geometry": [
   "p:10:G-CO.10",
   "p:10:G-SRT.2",
   "g10-trig",
   "p:10:G-C.2",
   "p:10:G-GMD.3"
  ]
 }
};
