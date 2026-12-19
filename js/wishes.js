/* Lời chúc. Rút lần lượt từ một "túi" đã xáo trộn, hết túi mới xáo lại,
   nên nhập tên bao nhiêu lần cũng không gặp lại lời vừa đọc. Thêm câu mới vào danh sách là dùng được ngay. */
const WISHES = [
  'Chúc bạn giữa mùa lạnh nhất vẫn luôn có một nơi sáng đèn chờ mình về.',
  'Mong bạn gặp được người chịu đứng cạnh mình cả khi gió tuyết thổi ngang.',
  'Chúc lòng bạn ấm như đống lửa nhỏ giữa rừng, đủ cho mình và đủ để chia cho người khác.',
  'Mong những điều bạn từng đánh rơi sẽ được trả lại, theo một cách dịu dàng hơn.',
  'Chúc bạn một đêm thật yên, chỉ có tiếng củi nổ tí tách và tiếng người mình thương cười.',
  'Mong bạn luôn đủ chậm để nhìn thấy tuyết rơi, và đủ vững để đi qua những ngày giông.',
  'Chúc bạn đi xa đến đâu cũng có dấu chân quen dẫn lối về nhà.',
  'Mong mỗi ngọn đèn trên cây đêm nay là một điều tốt lành tìm đến bạn trong năm mới.',
  'Chúc bạn được yêu theo cách mình cần, và đủ dịu dàng để yêu lại chính mình.',
  'Nếu năm qua quá lạnh, mong đống lửa này sưởi cho bạn một chút trước khi đi tiếp.',
  'Chúc những ước mơ còn ngủ dưới tuyết của bạn sẽ nảy mầm khi xuân sang.',
  'Mong bạn có thật nhiều buổi tối không cần nhìn đồng hồ.',
  'Chúc bàn tay bạn lúc nào cũng có một bàn tay khác để nắm khi trời trở gió.',
  'Mong bạn mạnh mẽ như cây thông: gió có rung thì tuyết rơi, còn cành vẫn xanh.',
  'Chúc bạn năm mới bớt một điều phải lo và thêm một người để kể.',
  'Mong ai đó đang nghĩ tới bạn đêm nay sẽ đủ can đảm để nói ra.',
  'Chúc bạn tìm thấy niềm vui ở những thứ nhỏ xíu, như chú thỏ vừa chạy ngang chân cây.',
  'Mong con đường phía trước của bạn có trăng, có sao và có bạn đồng hành.',
  'Cảm ơn bạn đã đi qua một năm dài. Ngồi xuống đây một lát, lửa vẫn còn ấm.',
  'Chúc gia đình bạn đông đủ, bữa cơm nóng hổi và không ai phải về muộn.',
  'Mong điều bạn thì thầm với ngôi sao trên ngọn cây sẽ thành sự thật sớm hơn bạn nghĩ.',
  'Chúc bạn một mùa Giáng sinh đáng nhớ đến mức nhiều năm sau nhắc lại vẫn thấy ấm.'
];

const drawWish = (() => {
  const KEY = 'noel-tuyet-wishes';
  let bag = [], last = -1;
  try { ({ bag, last } = { bag, last, ...JSON.parse(localStorage.getItem(KEY)) }); } catch { /* không lưu được thì vẫn rút bình thường */ }
  if (!Array.isArray(bag)) bag = [];
  bag = bag.filter(i => Number.isInteger(i) && i >= 0 && i < WISHES.length);
  return () => {
    if (!bag.length) {
      bag = WISHES.map((_, i) => i);
      for (let i = bag.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [bag[i], bag[j]] = [bag[j], bag[i]]; }
      if (bag[bag.length - 1] === last) bag.unshift(bag.pop());
    }
    last = bag.pop();
    try { localStorage.setItem(KEY, JSON.stringify({ bag, last })); } catch { /* như trên */ }
    return WISHES[last];
  };
})();
