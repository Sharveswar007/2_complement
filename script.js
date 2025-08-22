// 2's Complement Subtraction Tutorial
// Interactive educational tool for learning binary arithmetic

class TwosComplementCalculator {
  constructor() {
    this.currentStep = 0
    this.totalSteps = 4
    this.isCalculated = false
    this.autoPlayInterval = null
    this.animationSpeed = "normal"
    this.speedMultipliers = { slow: 2, normal: 1, fast: 0.5 }

    // Calculation results
    this.minuend = ""
    this.subtrahend = ""
    this.onesComplement = ""
    this.twosComplement = ""
    this.result = ""
    this.carry = ""

    this.initializeEventListeners()
    this.resetDisplay()
  }

  initializeEventListeners() {
    // Input validation with enhanced feedback
    document.getElementById("minuend").addEventListener("input", (e) => this.validateBinaryInput(e, "minuend"))
    document.getElementById("subtrahend").addEventListener("input", (e) => this.validateBinaryInput(e, "subtrahend"))

    // Main buttons
    document.getElementById("calculate-btn").addEventListener("click", () => this.calculate())
    document.getElementById("reset-btn").addEventListener("click", () => this.reset())
    document.getElementById("example-btn").addEventListener("click", () => this.loadExample())

    // Navigation buttons
    document.getElementById("prev-step").addEventListener("click", () => this.previousStep())
    document.getElementById("next-step").addEventListener("click", () => this.nextStep())
    document.getElementById("auto-play").addEventListener("click", () => this.toggleAutoPlay())

    document.getElementById("animation-speed").addEventListener("change", (e) => {
      this.animationSpeed = e.target.value
    })

    document.querySelectorAll(".progress-dot").forEach((dot) => {
      dot.addEventListener("click", (e) => {
        const step = Number.parseInt(e.target.dataset.step)
        if (this.isCalculated && step <= this.totalSteps) {
          this.showStep(step)
        }
      })
    })

    document.getElementById("verify-btn").addEventListener("click", () => this.showVerification())

    // Enter key support
    document.addEventListener("keypress", (e) => {
      if (e.key === "Enter") {
        if (!this.isCalculated) {
          this.calculate()
        } else {
          this.nextStep()
        }
      }
    })
  }

  validateBinaryInput(event, fieldName) {
    const input = event.target
    const value = input.value
    const feedbackElement = document.getElementById(`${fieldName}-feedback`)

    // Remove non-binary characters
    const cleanValue = value.replace(/[^01]/g, "")
    const limitedValue = cleanValue.slice(0, 8)

    if (input.value !== limitedValue) {
      input.value = limitedValue
    }

    // Enhanced visual feedback
    if (limitedValue.length > 0 && /^[01]+$/.test(limitedValue)) {
      input.style.borderColor = "#48bb78"
      input.style.backgroundColor = "#f0fff4"
      feedbackElement.className = "input-feedback success"
      feedbackElement.querySelector(".feedback-icon").textContent = "✅"
      feedbackElement.querySelector(".feedback-text").textContent = `Valid binary (${limitedValue.length} bits)`
    } else if (limitedValue.length === 0) {
      input.style.borderColor = "#e2e8f0"
      input.style.backgroundColor = "white"
      feedbackElement.className = "input-feedback"
      feedbackElement.querySelector(".feedback-icon").textContent = "💡"
      feedbackElement.querySelector(".feedback-text").textContent = "Enter binary number"
    } else {
      input.style.borderColor = "#e53e3e"
      input.style.backgroundColor = "#fef5e7"
      feedbackElement.className = "input-feedback error"
      feedbackElement.querySelector(".feedback-icon").textContent = "❌"
      feedbackElement.querySelector(".feedback-text").textContent = "Only 0s and 1s allowed"
    }
  }

  showError(message) {
    const errorDiv = document.getElementById("error-message")
    errorDiv.textContent = message
    errorDiv.classList.add("show")

    setTimeout(() => {
      errorDiv.classList.remove("show")
    }, 5000)
  }

  calculate() {
    const minuendInput = document.getElementById("minuend").value.trim()
    const subtrahendInput = document.getElementById("subtrahend").value.trim()

    // Validation
    if (!minuendInput || !subtrahendInput) {
      this.showError("Please enter both binary numbers! 🔢")
      return
    }

    if (!/^[01]+$/.test(minuendInput) || !/^[01]+$/.test(subtrahendInput)) {
      this.showError("Please enter valid binary numbers (only 0s and 1s)! ❌")
      return
    }

    if (minuendInput.length > 8 || subtrahendInput.length > 8) {
      this.showError("Please limit inputs to 8 bits maximum! 📏")
      return
    }

    // Pad to same length (minimum 4 bits for clarity)
    const maxLength = Math.max(4, minuendInput.length, subtrahendInput.length)
    this.minuend = minuendInput.padStart(maxLength, "0")
    this.subtrahend = subtrahendInput.padStart(maxLength, "0")

    // Calculate 2's complement
    this.calculateTwosComplement()

    // Perform addition
    this.performAddition()

    // Update display with animations
    this.updateAllDisplays()

    // Enable navigation
    this.isCalculated = true
    this.currentStep = 0
    this.updateNavigation()
    this.showStep(1)

    const calculateBtn = document.getElementById("calculate-btn")
    calculateBtn.textContent = "✅ Calculated!"
    calculateBtn.classList.add("animate-bounce")

    setTimeout(() => {
      calculateBtn.textContent = "🚀 Calculate"
      calculateBtn.classList.remove("animate-bounce")
    }, 2000)
  }

  calculateTwosComplement() {
    // Step 1: Find 1's complement (flip all bits)
    this.onesComplement = this.subtrahend
      .split("")
      .map((bit) => (bit === "0" ? "1" : "0"))
      .join("")

    // Step 2: Add 1 to get 2's complement
    let carry = 1
    let result = ""

    for (let i = this.onesComplement.length - 1; i >= 0; i--) {
      const sum = Number.parseInt(this.onesComplement[i]) + carry
      result = (sum % 2) + result
      carry = Math.floor(sum / 2)
    }

    this.twosComplement = result
  }

  performAddition() {
    let carry = 0
    let result = ""
    let carryString = ""
    const maxLength = this.minuend.length

    // Perform binary addition from right to left
    for (let i = maxLength - 1; i >= 0; i--) {
      const bit1 = Number.parseInt(this.minuend[i])
      const bit2 = Number.parseInt(this.twosComplement[i])
      const sum = bit1 + bit2 + carry

      result = (sum % 2) + result
      carry = Math.floor(sum / 2)
      carryString = carry + carryString
    }

    this.result = result
    this.carry = carryString

    // Handle final carry (overflow)
    if (carry > 0) {
      this.finalCarry = carry
    }
  }

  updateAllDisplays() {
    // Step 1: Original problem with decimal conversion
    document.getElementById("display-minuend").textContent = this.minuend
    document.getElementById("display-subtrahend").textContent = this.subtrahend
    document.getElementById("original-problem").textContent = `${this.minuend} - ${this.subtrahend}`

    // Add decimal displays
    document.getElementById("minuend-decimal").textContent = `(${Number.parseInt(this.minuend, 2)}₁₀)`
    document.getElementById("subtrahend-decimal").textContent = `(${Number.parseInt(this.subtrahend, 2)}₁₀)`

    // Step 2: 2's complement calculation with interactive bit flipping
    document.getElementById("step2-original").textContent = this.subtrahend
    document.getElementById("step2-ones-comp").textContent = this.onesComplement
    document.getElementById("step2-twos-comp").textContent = this.twosComplement

    // Create interactive bit flipping
    this.createBitFlipAnimation()

    // Step 3: Addition with step-by-step visualization
    document.getElementById("step3-minuend").textContent = this.minuend
    document.getElementById("step3-twos-comp").textContent = this.twosComplement
    document.getElementById("step3-carry").textContent = this.carry
    document.getElementById("step3-result").textContent = this.result

    // Create addition steps visualization
    this.createAdditionStepsVisualization()

    // Step 4: Final result
    document.getElementById("final-answer").textContent = this.result

    // Result explanation
    const explanation = this.generateExplanation()
    document.getElementById("result-explanation").innerHTML = explanation
  }

  generateExplanation() {
    const minuendDecimal = Number.parseInt(this.minuend, 2)
    const subtrahendDecimal = Number.parseInt(this.subtrahend, 2)
    const resultDecimal = Number.parseInt(this.result, 2)
    const expectedResult = minuendDecimal - subtrahendDecimal

    let explanation = `<p><strong>Decimal Check:</strong> ${minuendDecimal} - ${subtrahendDecimal} = ${expectedResult}</p>`

    if (this.finalCarry) {
      explanation += `<p><strong>Overflow:</strong> Final carry bit (${this.finalCarry}) is discarded in ${this.minuend.length}-bit arithmetic.</p>`
    }

    if (expectedResult >= 0) {
      explanation += `<p><strong>Result:</strong> ${this.result} in binary = ${resultDecimal} in decimal ✅</p>`
    } else {
      explanation += `<p><strong>Negative Result:</strong> The result represents ${expectedResult} in 2's complement form.</p>`
    }

    return explanation
  }

  showStep(stepNumber) {
    // Remove active class from all steps
    document.querySelectorAll(".step-card").forEach((card) => {
      card.classList.remove("active")
    })

    // Update progress dots
    document.querySelectorAll(".progress-dot").forEach((dot, index) => {
      dot.classList.remove("active", "completed")
      if (index + 1 < stepNumber) {
        dot.classList.add("completed")
      } else if (index + 1 === stepNumber) {
        dot.classList.add("active")
      }
    })

    // Add active class to current step with enhanced animations
    const currentCard = document.getElementById(`step-${stepNumber}`)
    if (currentCard) {
      currentCard.classList.add("active")

      // Different animation based on step
      if (stepNumber === 1) {
        currentCard.classList.add("animate-slide-left")
      } else if (stepNumber === 2) {
        currentCard.classList.add("animate-slide-right")
        this.animateBitFlipping()
      } else if (stepNumber === 3) {
        currentCard.classList.add("animate-bounce")
        this.animateAddition()
      } else if (stepNumber === 4) {
        currentCard.classList.add("animate-glow")
        this.showCelebration()
      }

      // Update step status
      const statusSpan = currentCard.querySelector(".step-status")
      if (stepNumber <= this.currentStep + 1) {
        statusSpan.textContent = "✅"
        currentCard.classList.add("completed")
      } else {
        statusSpan.textContent = "⏳"
      }

      // Scroll to step
      currentCard.scrollIntoView({ behavior: "smooth", block: "center" })
    }

    // Update progress bar
    const progress = (stepNumber / this.totalSteps) * 100
    document.getElementById("progress").style.width = `${progress}%`

    this.currentStep = stepNumber - 1
    this.updateNavigation()
  }

  nextStep() {
    if (this.currentStep < this.totalSteps - 1) {
      this.showStep(this.currentStep + 2)
    }
  }

  previousStep() {
    if (this.currentStep > 0) {
      this.showStep(this.currentStep)
    }
  }

  updateNavigation() {
    const prevBtn = document.getElementById("prev-step")
    const nextBtn = document.getElementById("next-step")

    prevBtn.disabled = !this.isCalculated || this.currentStep === 0
    nextBtn.disabled = !this.isCalculated || this.currentStep === this.totalSteps - 1
  }

  toggleAutoPlay() {
    const autoPlayBtn = document.getElementById("auto-play")

    if (this.autoPlayInterval) {
      // Stop auto play
      clearInterval(this.autoPlayInterval)
      this.autoPlayInterval = null
      autoPlayBtn.textContent = "▶️ Auto Play"
      autoPlayBtn.style.background = "#f7fafc"
    } else {
      // Start auto play
      if (!this.isCalculated) {
        this.showError("Please calculate first before using auto play! 🎬")
        return
      }

      autoPlayBtn.textContent = "⏸️ Stop"
      autoPlayBtn.style.background = "#fed7d7"

      this.autoPlayInterval = setInterval(() => {
        if (this.currentStep < this.totalSteps - 1) {
          this.nextStep()
        } else {
          // Auto play finished
          this.toggleAutoPlay()
        }
      }, 3000)
    }
  }

  reset() {
    // Clear inputs with animation
    const inputs = document.querySelectorAll('input[type="text"]')
    inputs.forEach((input) => {
      input.style.transform = "scale(0.95)"
      setTimeout(() => {
        input.value = ""
        input.style.transform = "scale(1)"
        input.style.borderColor = "#e2e8f0"
        input.style.backgroundColor = "white"
      }, 100)
    })

    // Reset feedback displays
    document.querySelectorAll(".input-feedback").forEach((feedback) => {
      feedback.className = "input-feedback"
      feedback.querySelector(".feedback-icon").textContent = "💡"
      feedback.querySelector(".feedback-text").textContent = "Enter binary number"
    })

    // Reset calculation state
    this.isCalculated = false
    this.currentStep = 0

    // Stop auto play
    if (this.autoPlayInterval) {
      this.toggleAutoPlay()
    }

    // Reset displays
    this.resetDisplay()

    // Reset navigation
    this.updateNavigation()

    // Hide error message and verification
    document.getElementById("error-message").classList.remove("show")
    document.getElementById("verification-details").classList.remove("show")

    // Reset button text with animation
    const resetBtn = document.getElementById("reset-btn")
    resetBtn.textContent = "✅ Reset!"
    resetBtn.classList.add("animate-bounce")

    setTimeout(() => {
      resetBtn.textContent = "🔄 Reset"
      resetBtn.classList.remove("animate-bounce")
    }, 1000)
  }

  resetDisplay() {
    // Reset all step displays
    document.querySelectorAll(".step-card").forEach((card) => {
      card.classList.remove("active", "completed", "animate")
      const statusSpan = card.querySelector(".step-status")
      statusSpan.textContent = "⏳"
    })

    // Reset binary displays
    document.querySelectorAll(".binary-number").forEach((span) => {
      if (!span.textContent.includes("0001")) {
        span.textContent = "----"
      }
    })

    // Reset specific displays
    document.getElementById("original-problem").textContent = "A - B"
    document.getElementById("final-answer").textContent = "----"
    document.getElementById("result-explanation").textContent = "Click calculate to see the result!"
    document.getElementById("step3-carry").textContent = "----"

    // Reset progress bar
    document.getElementById("progress").style.width = "0%"
  }

  loadExample() {
    const examples = [
      { minuend: "1101", subtrahend: "0011" },
      { minuend: "1010", subtrahend: "0110" },
      { minuend: "1111", subtrahend: "0001" },
      { minuend: "1000", subtrahend: "0101" },
    ]

    const example = examples[Math.floor(Math.random() * examples.length)]

    // Animate input filling
    this.animateInputFill("minuend", example.minuend)
    setTimeout(() => {
      this.animateInputFill("subtrahend", example.subtrahend)
    }, 500 * this.speedMultipliers[this.animationSpeed])
  }

  animateInputFill(inputId, value) {
    const input = document.getElementById(inputId)
    input.value = ""

    let index = 0
    const fillInterval = setInterval(() => {
      if (index < value.length) {
        input.value += value[index]
        input.dispatchEvent(new Event("input"))
        index++
      } else {
        clearInterval(fillInterval)
      }
    }, 200 * this.speedMultipliers[this.animationSpeed])
  }

  createBitFlipAnimation() {
    const container = document.getElementById("bit-flip-animation")
    container.innerHTML = ""

    this.subtrahend.split("").forEach((bit, index) => {
      const bitElement = document.createElement("span")
      bitElement.className = "bit-flip"
      bitElement.textContent = bit
      bitElement.addEventListener("click", () => {
        bitElement.classList.add("flipping")
        setTimeout(() => {
          bitElement.textContent = bit === "0" ? "1" : "0"
          bitElement.classList.remove("flipping")
          bitElement.classList.add("flipped")
        }, 300 * this.speedMultipliers[this.animationSpeed])
      })
      container.appendChild(bitElement)
    })
  }

  createAdditionStepsVisualization() {
    const container = document.getElementById("addition-columns")
    container.innerHTML = ""

    for (let i = 0; i < this.minuend.length; i++) {
      const column = document.createElement("div")
      column.className = "addition-column"

      const bit1 = this.minuend[i]
      const bit2 = this.twosComplement[i]
      const carryIn = i > 0 ? Number.parseInt(this.carry[i - 1]) : 0
      const sum = Number.parseInt(bit1) + Number.parseInt(bit2) + carryIn
      const result = sum % 2
      const carryOut = Math.floor(sum / 2)

      column.innerHTML = `
        <div class="column-header">Bit ${this.minuend.length - i - 1}</div>
        <div class="column-values">
          ${bit1}<br>
          +${bit2}<br>
          ${carryIn > 0 ? `+${carryIn}` : ""}
        </div>
        <div class="column-result">
          = ${result}<br>
          ${carryOut > 0 ? `carry ${carryOut}` : ""}
        </div>
      `

      // Add click animation
      column.addEventListener("click", () => {
        column.classList.add("active")
        setTimeout(() => {
          column.classList.remove("active")
        }, 1000 * this.speedMultipliers[this.animationSpeed])
      })

      container.appendChild(column)
    }
  }

  animateBitFlipping() {
    const additionAnimation = document.getElementById("addition-animation")
    if (additionAnimation) {
      additionAnimation.classList.add("show")
    }
  }

  animateAddition() {
    const carryDisplay = document.getElementById("step3-carry")
    if (carryDisplay && this.carry) {
      carryDisplay.innerHTML = ""
      this.carry.split("").forEach((bit, index) => {
        const span = document.createElement("span")
        span.className = "carry-bit"
        span.textContent = bit
        span.style.animationDelay = `${index * 0.2 * this.speedMultipliers[this.animationSpeed]}s`
        carryDisplay.appendChild(span)
      })
    }
  }

  showCelebration() {
    const container = document.getElementById("celebration-container")
    const particles = ["🎉", "✨", "🎊", "⭐", "💫", "🌟"]

    for (let i = 0; i < 10; i++) {
      setTimeout(
        () => {
          const particle = document.createElement("div")
          particle.className = "celebration-particle"
          particle.textContent = particles[Math.floor(Math.random() * particles.length)]
          particle.style.left = Math.random() * 100 + "%"
          particle.style.animationDelay = Math.random() * 0.5 + "s"
          container.appendChild(particle)

          setTimeout(() => {
            particle.remove()
          }, 2000)
        },
        i * 100 * this.speedMultipliers[this.animationSpeed],
      )
    }
  }

  showVerification() {
    const details = document.getElementById("verification-details")
    const minuendDecimal = Number.parseInt(this.minuend, 2)
    const subtrahendDecimal = Number.parseInt(this.subtrahend, 2)
    const resultDecimal = Number.parseInt(this.result, 2)
    const expectedResult = minuendDecimal - subtrahendDecimal

    details.innerHTML = `
      <h4>🔍 Verification Steps:</h4>
      <p><strong>Original:</strong> ${minuendDecimal} - ${subtrahendDecimal} = ${expectedResult}</p>
      <p><strong>Binary Result:</strong> ${this.result} = ${resultDecimal} in decimal</p>
      <p><strong>2's Complement Process:</strong></p>
      <ul>
        <li>1's Complement of ${this.subtrahend}: ${this.onesComplement}</li>
        <li>Add 1: ${this.onesComplement} + 1 = ${this.twosComplement}</li>
        <li>Final Addition: ${this.minuend} + ${this.twosComplement} = ${this.result}</li>
      </ul>
      <p class="${expectedResult === resultDecimal ? "text-green-600" : "text-red-600"}">
        <strong>${expectedResult === resultDecimal ? "✅ Correct!" : "❌ Check calculation"}</strong>
      </p>
    `

    details.classList.add("show")
  }
}

document.addEventListener("DOMContentLoaded", () => {
  new TwosComplementCalculator()

  // Add enhanced easter eggs and interactions
  addEnhancedEasterEggs()
})

function addEnhancedEasterEggs() {
  // Konami code for fun
  let konamiCode = []
  const konamiSequence = [
    "ArrowUp",
    "ArrowUp",
    "ArrowDown",
    "ArrowDown",
    "ArrowLeft",
    "ArrowRight",
    "ArrowLeft",
    "ArrowRight",
    "KeyB",
    "KeyA",
  ]

  document.addEventListener("keydown", (e) => {
    konamiCode.push(e.code)
    if (konamiCode.length > konamiSequence.length) {
      konamiCode.shift()
    }

    if (konamiCode.join(",") === konamiSequence.join(",")) {
      // Enhanced easter egg with more animations
      document.body.style.animation = "pulse 0.5s ease-in-out 3"

      // Create rainbow effect
      const rainbowColors = [
        "#ff0000",
        "#ff8000",
        "#ffff00",
        "#80ff00",
        "#00ff00",
        "#00ff80",
        "#00ffff",
        "#0080ff",
        "#0000ff",
        "#8000ff",
        "#ff00ff",
        "#ff0080",
      ]
      let colorIndex = 0

      const rainbowInterval = setInterval(() => {
        document.body.style.background = `linear-gradient(135deg, ${rainbowColors[colorIndex]} 0%, ${rainbowColors[(colorIndex + 1) % rainbowColors.length]} 100%)`
        colorIndex = (colorIndex + 1) % rainbowColors.length
      }, 200)

      // Show enhanced special message
      const specialMessage = document.createElement("div")
      specialMessage.innerHTML = `
        <div style="font-size: 2rem; margin-bottom: 1rem;">🎉✨🎊</div>
        <div>Konami Code Activated!</div>
        <div>You're a binary master!</div>
        <div style="font-size: 2rem; margin-top: 1rem;">🎉✨🎊</div>
      `
      specialMessage.style.cssText = `
        position: fixed;
        top: 50%;
        left: 50%;
        transform: translate(-50%, -50%);
        background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
        color: white;
        padding: 3rem;
        border-radius: 20px;
        font-size: 1.5rem;
        font-weight: bold;
        text-align: center;
        z-index: 9999;
        box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
        animation: bounceIn 0.8s ease-out;
      `

      document.body.appendChild(specialMessage)

      setTimeout(() => {
        clearInterval(rainbowInterval)
        document.body.style.background = "linear-gradient(135deg, #667eea 0%, #764ba2 100%)"
        specialMessage.remove()
      }, 5000)

      konamiCode = []
    }
  })

  // Enhanced random binary facts with animations
  let idleTimer
  const binaryFacts = [
    "💡 Did you know? 2's complement was invented to make subtraction easier in computers!",
    "🤖 Fun fact: Most modern processors use 2's complement for signed integers!",
    "⚡ Binary arithmetic is the foundation of all digital computing!",
    "🧠 The 2's complement of a number plus the original number always equals 2^n!",
    "🔢 In 4-bit 2's complement, you can represent numbers from -8 to +7!",
    "🎯 2's complement eliminates the need for separate subtraction circuits!",
    "🌟 The leftmost bit in 2's complement represents the sign (0=positive, 1=negative)!",
    "🚀 2's complement makes overflow detection much simpler in processors!",
  ]

  function resetIdleTimer() {
    clearTimeout(idleTimer)
    idleTimer = setTimeout(() => {
      if (!document.querySelector(".error-message.show")) {
        const randomFact = binaryFacts[Math.floor(Math.random() * binaryFacts.length)]
        const factDiv = document.getElementById("error-message")
        factDiv.textContent = randomFact
        factDiv.style.background = "rgba(102, 126, 234, 0.1)"
        factDiv.style.color = "#4a5568"
        factDiv.style.animation = "slideInFromLeft 0.5s ease-out"
        factDiv.classList.add("show")

        setTimeout(() => {
          factDiv.style.animation = "slideInFromRight 0.5s ease-out"
          setTimeout(() => {
            factDiv.classList.remove("show")
            factDiv.style.background = "rgba(229, 62, 62, 0.1)"
            factDiv.style.color = "#e53e3e"
            factDiv.style.animation = ""
          }, 500)
        }, 4000)
      }
    }, 25000) // Show fact after 25 seconds of inactivity
  }
  // Reset idle timer on any user interaction
  ;["mousedown", "mousemove", "keypress", "scroll", "touchstart", "click"].forEach((event) => {
    document.addEventListener(event, resetIdleTimer, true)
  })

  resetIdleTimer()

  document.addEventListener("click", (e) => {
    if (e.target.matches("button, .bit-flip, .addition-column, .progress-dot")) {
      // Visual click feedback
      e.target.style.transform = "scale(0.95)"
      setTimeout(() => {
        e.target.style.transform = ""
      }, 100)
    }
  })
}
