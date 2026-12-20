/* CELLVERSE 3.0 content. The study chapters follow the Grade 10 Biology Study Guide (source of truth). */
(function () {
  'use strict';
  const CV = window.CV;

  const callout = (t, label, html) => '<div class="callout ' + t + '"><b class="t">' + label + '</b>' + html + '</div>';

  CV.CHAPTERS = [
    {
      id: 'cycle', n: 1, lesson: 'cycle', ic: '🔄', title: 'The Cell Cycle',
      html: `
<p>The cell cycle is the ordered series of events through which a cell grows, copies its DNA, and divides. It allows organisms to grow, replace damaged cells, and maintain tissues. In eukaryotic cells it is divided into <b>interphase</b> and the <b>mitotic (M) phase</b>.</p>
<h3>Interphase: preparation, not inactivity</h3>
<p><b>G1 (first gap):</b> The cell grows, performs its normal functions, makes RNA and proteins, and increases the number of organelles. At the <b>G1 checkpoint</b> it checks cell size, nutrients, growth signals, and DNA condition. Some cells leave the cycle and enter <b>G0</b>, a resting or non-dividing state. Some cells can later re-enter the cycle.</p>
<p><b>S (synthesis):</b> DNA replication takes place. Each DNA molecule is copied, so each chromosome now consists of two genetically identical <b>sister chromatids</b> joined at a <b>centromere</b>. The chromosome count does not double just because DNA has been copied: a human cell still has 46 chromosomes after S phase, but it has 92 chromatids.</p>
<p><b>G2 (second gap):</b> The cell grows more, produces proteins needed for division, checks the copied DNA, and prepares the machinery for mitosis. The <b>G2 checkpoint</b> can delay division if DNA is damaged or replication is incomplete.</p>
<h3>M phase and cytokinesis</h3>
<p><b>M phase</b> includes mitosis (division of the nucleus) and usually cytokinesis (division of the cytoplasm). Mitosis distributes one complete set of chromosomes to each new nucleus. Cytokinesis separates the cell into two daughter cells. In animal cells a contractile ring forms a <b>cleavage furrow</b>; in plant cells, vesicles build a <b>cell plate</b> that becomes new cell wall material.</p>
<h3>Chromosome vocabulary</h3>
<ul><li><b>Chromatin:</b> DNA associated with proteins, usually in a less condensed form.</li><li><b>Chromosome:</b> one continuous DNA molecule with associated proteins.</li><li><b>Sister chromatids:</b> the two copies of one replicated chromosome.</li><li><b>Centromere:</b> region that holds sister chromatids together and supports kinetochore formation.</li><li><b>Kinetochore:</b> protein structure where spindle microtubules attach.</li></ul>
<h3>Cell-cycle control and cancer</h3>
<p>Checkpoints help ensure conditions are suitable before the cell proceeds. The G1 checkpoint checks growth conditions and DNA damage; the G2 checkpoint checks DNA replication and damage; the <b>spindle checkpoint</b> checks that chromosomes are properly attached before sister chromatids separate. Cyclins and cyclin-dependent kinases help regulate timing. Mutations in genes controlling division can allow cells to divide when they should stop, contributing to cancer. Cancer involves abnormal regulation, survival, and growth of cells, not simply “fast cell division.”</p>
${callout('exam', 'Exam essentials', 'DNA is copied in S phase, not during mitosis. Interphase includes G1, S, and G2. Mitosis divides the nucleus; cytokinesis divides the cytoplasm.')}`,
      checks: [
        ['Why does DNA amount increase during S phase while chromosome number stays the same?', 'Each chromosome is copied into two sister chromatids that are still joined at the centromere, so the DNA amount doubles but they still count as one chromosome (46 chromosomes, 92 chromatids in a human cell).'],
        ['What does the G2 checkpoint verify?', 'That DNA has been copied completely and is not damaged. It can delay division if replication is incomplete or DNA is damaged.'],
        ['How does plant cytokinesis differ from animal cytokinesis?', 'Animal cells pinch in with a cleavage furrow (contractile ring). Plant cells build a cell plate from vesicles, which becomes the new cell wall.']
      ]
    },
    {
      id: 'mitosis', n: 2, lesson: 'mitosis', ic: '🧬', title: 'Mitosis',
      html: `
<p>Mitosis is nuclear division in eukaryotic cells. It normally produces two daughter nuclei with the same chromosome number and nearly identical genetic information as the original nucleus. It supports growth, tissue repair, and replacement of worn-out cells. Many single-celled eukaryotes also use mitosis for asexual reproduction.</p>
<h3>Before mitosis</h3>
<p>Mitosis begins after interphase. Each chromosome has two sister chromatids. The cell must move one copy of every chromosome to each side so both new nuclei receive a complete set.</p>
<h3>The stages of mitosis</h3>
<ul>
<li><b>Prophase:</b> Chromatin condenses into visible chromosomes. Each chromosome has two sister chromatids. The mitotic spindle begins to form and centrosomes move toward opposite poles. Nuclear-envelope breakdown is often described as prometaphase.</li>
<li><b>Metaphase:</b> Chromosomes line up individually at the cell equator, called the <b>metaphase plate</b>. Spindle microtubules attach to kinetochores from opposite poles. The spindle checkpoint helps ensure proper attachment.</li>
<li><b>Anaphase:</b> Cohesin holding sister chromatids together is released. Sister chromatids separate and are pulled to opposite poles. Once separated, each chromatid is counted as an individual chromosome.</li>
<li><b>Telophase:</b> Chromosomes arrive at the poles and begin to decondense. New nuclear envelopes form around the two chromosome sets, and the spindle breaks down.</li>
<li><b>Cytokinesis:</b> The cytoplasm divides, producing two separate daughter cells.</li></ul>
<h3>What is the result?</h3>
<p>For a diploid cell with 2n = 4, mitosis produces two cells, each with 2n = 4. For a human somatic cell, the usual result is two daughter cells with 46 chromosomes each. Mitosis preserves chromosome number; it does not halve it.</p>
<h3>Spindle fibres and chromosome movement</h3>
<p>The mitotic spindle is made mainly of microtubules. Kinetochore microtubules attach to chromosomes. Other microtubules help position and elongate the spindle. If a chromosome is not attached correctly, the spindle checkpoint can delay anaphase.</p>
<h3>Animal vs. plant cells</h3>
<p>Animal cells usually divide by forming a cleavage furrow as an actin-myosin ring tightens. Plant cells have a rigid cell wall, so they form a cell plate in the middle. The cell plate grows outward and becomes the new separating wall.</p>
${callout('warn', 'Common mistakes', 'Metaphase is when chromosomes line up; anaphase is when sister chromatids separate. Mitosis is nuclear division, not the whole cell cycle. Daughter cells are genetically very similar under normal conditions, although mutations can occur.')}`,
      checks: [
        ['Why must chromosomes attach to spindle fibres?', 'Spindle fibres (kinetochore microtubules) pull the chromatids apart and to opposite poles, so each new nucleus gets one complete set. If attachment is wrong, the spindle checkpoint delays anaphase.'],
        ['What is the difference between a chromosome and a chromatid?', 'A chromatid is one of the two identical copies of a replicated chromosome. Joined at the centromere they are sister chromatids; once they separate in anaphase, each is counted as an individual chromosome.'],
        ['Why does mitosis not reduce chromosome number?', 'Sister chromatids separate, so each daughter nucleus receives one copy of every chromosome. A 2n cell gives two 2n cells.']
      ]
    },
    {
      id: 'meiosis', n: 3, lesson: 'meiosis', ic: '✨', title: 'Meiosis',
      html: `
<p>Meiosis is a special type of cell division that reduces chromosome number by half and helps produce haploid cells used in sexual reproduction. It includes one round of DNA replication followed by two nuclear divisions: meiosis I and meiosis II. In animals, meiosis produces sperm or egg cells (or their precursors, depending on the organism and sex).</p>
<h3>Key vocabulary</h3>
<p><b>Diploid (2n):</b> a cell with two sets of chromosomes, one set inherited from each parent. <b>Haploid (n):</b> a cell with one set. <b>Homologous chromosomes:</b> a pair with the same genes at corresponding locations, one inherited from each parent; they may carry different alleles. <b>Gamete:</b> a reproductive cell such as a sperm or egg.</p>
<h3>Meiosis I: homologous chromosomes separate</h3>
<ul>
<li><b>Prophase I:</b> Chromosomes condense. Homologous chromosomes pair in <b>synapsis</b>, forming a <b>tetrad</b> (four chromatids). Non-sister chromatids may exchange corresponding DNA segments in <b>crossing over</b>. Exchange points are called <b>chiasmata</b>.</li>
<li><b>Metaphase I:</b> Homologous pairs line up at the equator. The orientation of each pair is random, creating <b>independent assortment</b>.</li>
<li><b>Anaphase I:</b> Homologous chromosomes move to opposite poles. Sister chromatids remain joined. This is the reduction division because the chromosome sets are separated.</li>
<li><b>Telophase I and cytokinesis:</b> The cell divides into two haploid cells. Each chromosome still consists of two sister chromatids.</li></ul>
<h3>Between the two divisions</h3>
<p>There is <b>no second S phase</b>. DNA is not replicated again between meiosis I and meiosis II. The cell separates sister chromatids without doubling the DNA again.</p>
<h3>Meiosis II: sister chromatids separate</h3>
<ul><li><b>Prophase II:</b> A new spindle forms in each haploid cell.</li><li><b>Metaphase II:</b> Chromosomes line up individually at each cell’s equator.</li><li><b>Anaphase II:</b> Sister chromatids separate and move to opposite poles.</li><li><b>Telophase II and cytokinesis:</b> Nuclei form and the cells divide. The usual outcome is four haploid cells.</li></ul>
<h3>Why are the products genetically different?</h3>
<p><b>Crossing over</b> exchanges DNA between non-sister chromatids of homologous chromosomes during Prophase I. <b>Independent assortment</b> results from the random orientation of homologous pairs at Metaphase I. In humans, independent assortment alone can produce 2²³ (about 8.4 million) chromosome combinations in a gamete, before considering crossing over. Random fertilization increases variation further.</p>
${callout('exam', 'Exam essentials', 'Meiosis I separates homologous chromosomes. Meiosis II separates sister chromatids. Crossing over occurs in Prophase I. DNA replicates once before Meiosis I, not between the divisions. The usual result is four genetically varied haploid cells.')}`,
      checks: [
        ['Why are homologous chromosomes not the same as sister chromatids?', 'Homologous chromosomes are two different chromosomes (one from each parent) with the same genes but possibly different alleles. Sister chromatids are identical copies of one replicated chromosome.'],
        ['What separates in Anaphase I? What separates in Anaphase II?', 'Anaphase I: homologous chromosomes separate (sister chromatids stay joined). Anaphase II: sister chromatids separate.'],
        ['How do crossing over and independent assortment create variation?', 'Crossing over swaps DNA between non-sister chromatids in Prophase I, making new allele combinations on a chromosome. Independent assortment is the random orientation of homologous pairs in Metaphase I, so gametes receive different mixes of maternal and paternal chromosomes.']
      ]
    },
    {
      id: 'compare', n: 4, lesson: null, ic: '⚖️', title: 'Compare, Connect & Revise',
      html: `
<h3>Mitosis vs. meiosis</h3>
<div class="tblwrap"><table class="tbl"><thead><tr><th>Feature</th><th>Mitosis</th><th>Meiosis</th></tr></thead><tbody>
<tr><td>Main role</td><td>Growth, repair, replacement</td><td>Make haploid reproductive cells</td></tr>
<tr><td>DNA replication</td><td>Once before division</td><td>Once before Meiosis I</td></tr>
<tr><td>Nuclear divisions</td><td>One</td><td>Two</td></tr>
<tr><td>Homolog pairing</td><td>No synapsis</td><td>Yes, in Prophase I</td></tr>
<tr><td>Products</td><td>Usually 2 cells</td><td>Usually 4 cells</td></tr>
<tr><td>Chromosome number</td><td>Maintained</td><td>Halved</td></tr>
<tr><td>Genetic similarity</td><td>Usually very similar</td><td>Genetically varied</td></tr></tbody></table></div>
<h3>Meiosis I vs. meiosis II</h3>
<p>Meiosis I separates homologous chromosomes, reducing the number of chromosome sets from diploid to haploid. Meiosis II separates sister chromatids. The second division resembles mitosis in the way chromatids line up and separate, but it begins with haploid cells and there is no DNA replication beforehand.</p>
<h3>Chromosome-counting example</h3>
<p>Imagine a diploid cell with 2n = 4. Before S phase it has 4 chromosomes and 4 chromatids. After S phase it still has 4 chromosomes but 8 chromatids. After Meiosis I, each of the two cells has 2 chromosomes, each still made of 2 chromatids. After Meiosis II, each of the four cells has 2 chromosomes, each made of one chromatid.</p>
<h3>Fast exam checklist</h3>
<ul><li>Know the correct order of every stage.</li><li>Know what lines up and what separates in each division.</li><li>Distinguish chromosome number from DNA amount.</li><li>Know where crossing over and independent assortment occur.</li><li>Explain why meiosis creates variation and mitosis usually preserves genetic information.</li><li>Interpret diagrams showing chromosomes, chromatids, centromeres, and spindle fibres.</li></ul>
<h3>Glossary</h3>
<p><b>Allele:</b> a version of a gene. <b>Centrosome:</b> a major microtubule-organizing centre in animal cells. <b>Chromatid:</b> one of the two copies of a replicated chromosome. <b>Diploid:</b> two chromosome sets. <b>Haploid:</b> one chromosome set. <b>Synapsis:</b> pairing of homologous chromosomes. <b>Tetrad:</b> paired homologous chromosomes containing four chromatids. <b>Crossing over:</b> exchange of DNA between non-sister chromatids. <b>Independent assortment:</b> random orientation of homologous pairs. <b>Cytokinesis:</b> division of cytoplasm.</p>`,
      checks: [
        ['A cell has 2n = 6. How many chromosomes and chromatids after S phase?', '6 chromosomes, 12 chromatids. After meiosis I: 2 cells with 3 chromosomes (6 chromatids each cell). After meiosis II: 4 cells with 3 single-chromatid chromosomes each.'],
        ['Give three differences between mitosis and meiosis.', 'Mitosis: one division, two cells, chromosome number maintained, no synapsis, cells usually very similar. Meiosis: two divisions, four cells, number halved, synapsis in Prophase I, cells genetically varied.']
      ]
    },
    {
      id: 'mendel', n: 5, lesson: null, ic: '🌱', title: 'Mendel and Inheritance',
      html: `
<p><b>Heredity</b> is the passing of characteristics from parents to offspring. <b>Genetics</b> is the study of heredity and variation. A <b>trait</b> is an inherited characteristic.</p>
<h3>Gregor Mendel and pea plants</h3>
<p>Gregor Johann Mendel (1822–1884), known as the Father of Genetics, studied about 30,000 pea plants and published his findings in 1866. Pea plants are useful because they are easy to grow, have short life cycles, produce many offspring, show clear traits, and can self-pollinate or be cross-pollinated.</p>
<p>He studied seven traits: seed shape (round/wrinkled), seed color (yellow/green), flower color (purple/white), pod shape (inflated/constricted), pod color (green/yellow), flower position (axial/terminal), and stem length (tall/short).</p>
<h3>Pollination and controlled crosses</h3>
<p>Pollination transfers pollen from anther to stigma. Fertilization is the later fusion of male and female gametes. To control pollination, Mendel selected parent plants, removed anthers from the flower receiving pollen, transferred pollen from the donor to its stigma, allowed fertilization, then collected and planted the seeds.</p>
<h3>Generations and flower-color experiment</h3>
<p><b>P generation:</b> true-breeding PP (purple) × pp (white). <b>F1:</b> all Pp and purple. <b>F2:</b> Pp × Pp gives an expected 3 purple : 1 white phenotype ratio and 1 PP : 2 Pp : 1 pp genotype ratio. The white trait was hidden in F1, not lost.</p>
<h3>Alleles and inheritance</h3>
<p>A gene is a section of DNA influencing a trait; an allele is an alternative version of a gene. Dominant alleles are written with capital letters and show when at least one copy is present. Recessive alleles are written lowercase and show when two copies are present. Dominant does not mean more common, stronger, or better.</p>
<p><b>Genotype</b> is the allele combination (PP, Pp, pp); <b>phenotype</b> is the observable trait. <b>Homozygous</b> means two same alleles; <b>heterozygous</b> means two different alleles.</p>
<h3>Mendel's laws and crosses</h3>
<p><b>Law of Segregation:</b> the two alleles separate when gametes form, so each gamete receives one allele. <b>Law of Independent Assortment:</b> alleles of different genes can be distributed independently, especially when genes are on different chromosomes or far apart.</p>
<p>A Punnett square predicts probabilities: write parent genotypes, list gametes, combine alleles in each box, then calculate genotype and phenotype ratios. A <b>test cross</b> uses a homozygous recessive partner (pp) to identify an unknown dominant genotype.</p>
<p>For a dihybrid cross RrYy × RrYy, gametes RY, Ry, rY and ry are each expected at 25%; the F2 phenotype ratio is 9:3:3:1. A dihybrid test cross RrYy × rryy gives 1:1:1:1.</p>
<h3>Beyond simple dominance</h3>
<p>In <b>co-dominance</b>, both alleles are fully expressed (AB blood group). <b>Polygenic inheritance</b> involves two or more genes and can create continuous variation, such as height. Environment also affects phenotype, for example sunlight, nutrition, water, and soil conditions.</p>
${callout('tip', 'Interactive lesson', 'Work through the full hands-on lesson in <a href="#/mendel">Mendel &amp; Inheritance</a>, then practise in the <a href="#/punnett">Punnett Lab</a> and the <a href="#/labs">Pea Cross Lab</a>.')}`,
      checks: [
        ['Why did the white flower trait reappear in the F2 generation?', 'The recessive allele p was hidden (masked) in the heterozygous F1 plants, not lost. In Pp × Pp, one quarter of offspring get pp and show white.'],
        ['What does a test cross reveal, and which partner is used?', 'It reveals whether an individual showing the dominant phenotype is homozygous (PP) or heterozygous (Pp). It uses a homozygous recessive partner (pp).'],
        ['Why does “dominant” not mean “most common”?', 'Dominant only describes which allele is expressed when at least one copy is present. It says nothing about how common, strong or better the allele is.']
      ]
    },
    {
      id: 'dna', n: 6, lesson: null, ic: '🍅', title: 'Tomato DNA Extraction',
      html: `
<p>The activity releases DNA from tomato cells and makes it visible by precipitation. The white threads are many DNA molecules clumped together, not one visible double helix.</p>
<h3>Materials</h3>
<ul><li>Ripe tomato</li><li>Dish soap and a pinch of salt in warm water</li><li>Cold ethanol or isopropyl alcohol (90% or higher), chilled in a freezer for at least one hour</li><li>Coffee filter or cheesecloth, clear glass or test tube</li></ul>
<h3>Four steps: Mash → Lyse → Filter → Precipitate</h3>
<ul>
<li><b>Mash:</b> chop and crush the tomato. This physically breaks cell walls and releases cell contents.</li>
<li><b>Lyse:</b> add soap-and-salt solution and let it rest for 10 minutes. Soap dissolves cell and nuclear lipid membranes; salt shields DNA's negative charge so strands can clump.</li>
<li><b>Filter:</b> pour through a coffee filter and keep the clearer liquid. This removes cell walls and debris.</li>
<li><b>Precipitate:</b> slowly pour cold alcohol down the side of the glass; do not stir. DNA does not dissolve in cold alcohol, so white threads appear at the alcohol layer.</li></ul>
<h3>Result, limitations and safety</h3>
<p>The white stringy material can be spooled onto a wooden stick. The extract is not pure DNA: it can also contain RNA and proteins. In a real laboratory, protease removes proteins and RNase removes RNA. A warm water bath of about 50–60°C can help, although room temperature also works. Other ripe soft fruits, such as strawberry or banana, can also work.</p>
${callout('safe', 'Safety', 'Keep alcohol away from flames because it is flammable, do not taste lab materials, and wash hands after the activity.')}
<h3>Troubleshooting</h3>
<ul><li><b>Very little DNA or no threads:</b> a step may have been skipped or rushed.</li><li><b>Cloudy mixture with no clear layer:</b> alcohol may have been stirred in or poured too fast.</li><li><b>Threads hard to see:</b> pulp may not have been filtered out, or the alcohol may not have been cold enough.</li></ul>
${callout('tip', 'Virtual lab', 'Practise the whole procedure, with equipment, controls and mistakes, in the <a href="#/dnalab">Tomato DNA Lab</a>.')}`,
      checks: [
        ['Why is the alcohol poured slowly down the side of the glass without stirring?', 'So a separate alcohol layer forms on top. DNA is insoluble in cold alcohol and clumps into white threads at the boundary. Stirring or pouring fast mixes the layers and gives a cloudy mixture.'],
        ['Why is the extract not pure DNA?', 'It also contains RNA and proteins. In a real lab, protease removes proteins and RNase removes RNA.']
      ]
    }
  ];

  /* ---------- organelles (Cell Explorer; supporting content kept from v2) ---------- */
  CV.PARTS = {
    membrane: ['Cell membrane', 'Controls what enters and leaves the cell.', 'A phospholipid bilayer with proteins. It is selectively permeable and holds receptors for signals.', '#3b82f6'],
    cytoplasm: ['Cytoplasm', 'Jelly-like fluid where organelles sit and many reactions happen.', 'Cytosol plus organelles. Glycolysis happens here. In cytokinesis the cytoplasm is divided between daughter cells.', '#22d3ee'],
    nucleus: ['Nucleus', 'Stores DNA and controls cell activities.', 'Surrounded by a double envelope with pores. The nucleolus builds ribosome parts. The envelope breaks down in prophase and re-forms in telophase.', '#8b5cf6'],
    mito: ['Mitochondria', 'Make most of the cell’s ATP (energy) by cellular respiration.', 'Have their own DNA and a folded inner membrane. Cells that need lots of energy, like muscle, have many.', '#fb7185'],
    rer: ['Rough ER', 'Makes and folds proteins, then sends them onward.', 'Studded with ribosomes. Connected to the nuclear envelope.', '#38bdf8'],
    ser: ['Smooth ER', 'Makes lipids, helps detoxify chemicals, stores calcium.', 'No ribosomes on its surface.', '#2dd4bf'],
    ribo: ['Ribosomes', 'Build proteins by reading mRNA.', 'Found free in the cytoplasm and attached to rough ER. Not surrounded by a membrane.', '#e879f9'],
    golgi: ['Golgi apparatus', 'Modifies, sorts and packages proteins and lipids.', 'Stacked flat sacs. Ships cargo in vesicles to the membrane or lysosomes.', '#fbbf24'],
    lyso: ['Lysosomes', 'Break down waste, worn-out organelles and invaders.', 'Contain digestive enzymes that work best in acid.', '#facc15'],
    cent: ['Centrioles / centrosome', 'Help organize the spindle during cell division.', 'Found in the centrosome of animal cells. The centrosome is a major microtubule-organizing centre; centrosomes move to opposite poles in prophase.', '#86efac']
  };

  CV.VIDEOS = [
    { id: 'cell-cycle', t: 'The Cell Cycle', len: '0:14', d: 'G1 growth, S-phase DNA replication, G2 preparation and M-phase division.', lesson: 'cycle',
      marks: [[0, 'G1 · Growth'], [3, 'S · DNA synthesis'], [6, 'G2 · Preparation'], [8, 'M phase · Division']],
      pts: ['G1: the cell grows and carries out its normal functions.', 'S: DNA is copied; each chromosome becomes two sister chromatids joined at a centromere.', 'G2: the cell checks the copied DNA and prepares for mitosis.', 'M phase: mitosis divides the nucleus, cytokinesis divides the cytoplasm.'],
      q: { q: 'In the video, DNA is copied during which phase?', o: ['G1', 'S', 'G2', 'M'], a: 1, e: 'DNA replication happens in S (synthesis) phase, before mitosis begins.' } },
    { id: 'mitosis', t: 'Mitosis', len: '0:17', d: 'Prophase, metaphase, anaphase, telophase and cytokinesis.', lesson: 'mitosis',
      marks: [[0, 'Prophase'], [3, 'Metaphase'], [6, 'Anaphase'], [8, 'Telophase'], [11, 'Cytokinesis']],
      pts: ['Prophase: chromatin condenses; spindle forms.', 'Metaphase: chromosomes line up at the equator.', 'Anaphase: sister chromatids separate and move to opposite poles.', 'Telophase and cytokinesis: two nuclei form and the cytoplasm divides.'],
      q: { q: 'What separates during anaphase of mitosis?', o: ['Homologous chromosomes', 'Sister chromatids', 'Nuclear envelopes', 'Centrosomes only'], a: 1, e: 'In mitosis, sister chromatids separate in anaphase; each is then counted as a chromosome.' } },
    { id: 'meiosis', t: 'Meiosis', len: '0:17', d: 'Meiosis I and II produce four genetically different haploid cells.', lesson: 'meiosis',
      marks: [[0, 'Prophase I'], [3, 'Metaphase I'], [6, 'Anaphase I'], [8, 'Metaphase II'], [11, 'Anaphase II → four cells']],
      pts: ['Prophase I: homologous chromosomes pair (synapsis) and cross over.', 'Metaphase I: homologous pairs line up; orientation is random.', 'Anaphase I: homologous chromosomes separate.', 'Meiosis II: sister chromatids separate, giving four haploid cells. (The clip skips telophase I and prophase II to stay short.)'],
      q: { q: 'What is the usual result of meiosis in this video?', o: ['Two diploid cells', 'Four haploid cells', 'One haploid cell', 'Four diploid cells'], a: 1, e: 'Meiosis has two divisions and usually produces four haploid cells.' } },
    { id: 'crossing-over', t: 'Crossing Over', len: '0:14', d: 'Non-sister chromatids exchange DNA during Prophase I.', lesson: 'meiosis',
      marks: [[0, 'Pairing'], [3, 'Tetrad'], [6, 'DNA exchange'], [8, 'New combinations']],
      pts: ['Homologous chromosomes pair in synapsis.', 'A tetrad contains two chromosomes and four chromatids.', 'Non-sister chromatids exchange corresponding DNA segments at chiasmata.', 'The result is new combinations of alleles on the chromatids.'],
      q: { q: 'Crossing over happens between…', o: ['Sister chromatids', 'Non-sister chromatids of homologous chromosomes', 'Two different cells', 'Chromosomes in telophase'], a: 1, e: 'Crossing over exchanges DNA between non-sister chromatids of homologous chromosomes in Prophase I.' } }
  ];

  /* ---------- Mendel's seven traits ---------- */
  CV.TRAITS = [
    { id: 'shape', n: 'Seed shape', dom: 'Round', rec: 'Wrinkled', L: 'R', dc: '#d9b77a', rc: '#a7885a', kind: 'seed' },
    { id: 'color', n: 'Seed colour', dom: 'Yellow', rec: 'Green', L: 'Y', dc: '#facc15', rc: '#65a30d', kind: 'seed' },
    { id: 'flower', n: 'Flower colour', dom: 'Purple', rec: 'White', L: 'P', dc: '#a855f7', rc: '#f5f3ff', kind: 'flower' },
    { id: 'podshape', n: 'Pod shape', dom: 'Inflated', rec: 'Constricted', L: 'I', dc: '#65a30d', rc: '#65a30d', kind: 'pod' },
    { id: 'podcolor', n: 'Pod colour', dom: 'Green', rec: 'Yellow', L: 'G', dc: '#4ade80', rc: '#facc15', kind: 'pod' },
    { id: 'position', n: 'Flower position', dom: 'Axial', rec: 'Terminal', L: 'A', dc: '#f472b6', rc: '#f472b6', kind: 'pos' },
    { id: 'stem', n: 'Stem length', dom: 'Tall', rec: 'Short', L: 'T', dc: '#22c55e', rc: '#22c55e', kind: 'stem' }
  ];
})();
