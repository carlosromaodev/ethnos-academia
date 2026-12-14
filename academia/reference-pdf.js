// Este módulo só é descarregado quando o aluno escolhe guardar a referência.
import { PDFDocument, StandardFonts, rgb } from 'pdf-lib';

export async function downloadReference({ course, group, reference, rows, valid }) {
  const doc = await PDFDocument.create();
  doc.setTitle('ETHNOS Academia · Referência de demonstração');
  const page = doc.addPage([460, 560]);
  const regular = await doc.embedFont(StandardFonts.Helvetica);
  const bold = await doc.embedFont(StandardFonts.HelveticaBold);
  const red = rgb(0.56, 0.18, 0.12);
  const ink = rgb(0.1, 0.09, 0.07);
  const paper = rgb(0.96, 0.95, 0.92);
  const line = (s, y, size = 12, font = regular, color = ink) =>
    page.drawText(s.replace(/\s/g, ' '), { x: 36, y, size, font, color, maxWidth: 388 });
  page.drawRectangle({ x: 0, y: 0, width: 460, height: 560, color: paper });
  page.drawRectangle({ x: 0, y: 490, width: 460, height: 70, color: red });
  line('ethnos    /    ACADEMIA', 518, 17, bold, paper);
  line('Referência Multicaixa', 440, 24, bold);
  line(course.title, 412, 13);
  line('Turma ' + group + '   ·   ' + reference, 390, 11);
  rows.forEach(([label, value], i) => {
    const y = 332 - 66 * i;
    page.drawLine({
      start: { x: 36, y: y + 22 },
      end: { x: 424, y: y + 22 },
      thickness: 0.6,
      color: rgb(0.8, 0.77, 0.72),
    });
    line(label, y, 10);
    line(value, y - 23, 17, bold);
  });
  line('Validade simulada até ' + valid + ' (Luanda)', 136, 11);
  line('DEMONSTRAÇÃO · SEM VALOR PARA PAGAMENTO', 74, 12, bold, red);
  line('Este documento de exemplo não é um recibo.', 52, 11);
  const bytes = await doc.save();
  const url = URL.createObjectURL(new Blob([bytes], { type: 'application/pdf' }));
  const link = document.createElement('a');
  link.href = url;
  link.download = 'ETHNOS-' + reference + '.pdf';
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 30000);
}
