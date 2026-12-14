let basket = {
    totalCount: 0, 
    totalPrice: 0,
    //체크한 장바구니 상품 비우기
    delCheckedItem: function(){
        document.querySelectorAll("input[name=buy]:checked").forEach(function (item) {
            item.parentElement.parentElement.parentElement.remove();
        });
        //AJAX 서버 업데이트 전송
    
        //전송 처리 결과가 성공이면
        this.reCalc();
        this.updateUI();
    },
    //장바구니 전체 비우기
    delAllItem: function(){
        document.querySelectorAll('.row.data').forEach(function (item) {
            item.remove();
          });
          //AJAX 서버 업데이트 전송
        
          //전송 처리 결과가 성공이면
          this.totalCount = 0;
          this.totalPrice = 0;
          this.reCalc();
          this.updateUI();
    },
    //재계산
    reCalc: function(){
        this.totalCount = 0;
        this.totalPrice = 0;
        document.querySelectorAll(".p_num").forEach(function (item) {
            if(item.parentElement.parentElement.parentElement.previousElementSibling.firstElementChild.firstElementChild.checked == true){
                var count = parseInt(item.getAttribute('value'));
                this.totalCount += count;
                var price = item.parentElement.parentElement.previousElementSibling.firstElementChild.getAttribute('value');
                this.totalPrice += count * price;
            }
        }, this); // forEach 2번째 파라메터로 객체를 넘겨서 this 가 객체리터럴을 가리키도록 함. - thisArg
    },
    //화면 업데이트
    updateUI: function () {
        document.querySelector('#sum_p_num').textContent = '상품갯수: ' + this.totalCount.formatNumber() + '개';
        document.querySelector('#sum_p_price').textContent = '합계금액: ' + this.totalPrice.formatNumber() + '원';
    },
    //개별 수량 변경
    // Older pages can still call this entry point from the shared handler script.
    changePNum: function (pos, event) {
        const item = document.getElementById('p_num' + pos);
        const icon = event.target.classList;
        const step = icon.contains('up') ? 1 : icon.contains('down') ? -1 : 0;
        this.setQuantity(item, step ? Number(item.getAttribute('value')) + step : Number(item.value));
    },
    setQuantity: function (item, newval) {
        if (!Number.isInteger(newval) || newval < 1 || newval > 99) {
            item.value = item.getAttribute('value');
            return false;
        }

        item.setAttribute('value', newval);
        item.value = newval;

        var price = item.parentElement.parentElement.previousElementSibling.firstElementChild.getAttribute('value');
        item.parentElement.parentElement.nextElementSibling.textContent = (newval * price).formatNumber()+"원";
        //AJAX 업데이트 전송

        //전송 처리 결과가 성공이면    
        this.reCalc();
        this.updateUI();
    },
    checkItem: function () {
        this.reCalc();
        this.updateUI();
    },
    delItem: function (event) {
        event.currentTarget.closest('.row.data').remove();
        this.reCalc();
        this.updateUI();
    }
}

document.addEventListener('DOMContentLoaded', () => {
    document.querySelectorAll('.p_num').forEach(item => {
        item.oninput = () => {
            if (item.value !== '') basket.setQuantity(item, Number(item.value));
        };
        item.onblur = () => basket.setQuantity(item, Number(item.value));
        item.parentElement.querySelectorAll('[data-cart-step]').forEach(button => {
            button.onclick = () => basket.setQuantity(
                item, Number(item.getAttribute('value')) + Number(button.dataset.cartStep)
            );
        });
    });
    document.querySelectorAll('[data-cart-delete]').forEach(button => {
        button.onclick = event => basket.delItem(event);
    });
    basket.checkItem();
});

// 숫자 3자리 콤마찍기
Number.prototype.formatNumber = function(){
    if(this==0) return 0;
    let regex = /(^[+-]?\d+)(\d{3})/;
    let nstr = (this + '');
    while (regex.test(nstr)) nstr = nstr.replace(regex, '$1' + ',' + '$2');
    return nstr;
};

function sing() {
      
    window.open('고객문의.html', 'Popup', 'width=400,height=400');
  }

  function showContent(contentId) {

  }

  function hhh() {
    
    window.open('장바구니.html', 'Popup', 'width=400,height=400');
  }

  function showContent(contentId) {
  }

  function log() {
    
    window.open('로그인 메인.html', 'Popup', 'width=400,height=400');
  }

  function showContent(contentId) {
  }



