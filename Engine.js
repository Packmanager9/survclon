   const squaretable = {} 
    for (let t = 0; t < 10000000; t++) {
        squaretable[`${t}`] = Math.sqrt(t)
        if (t > 999) {
            t += 9
        }
    }
    let video_recorder 
    let recording = 0
    const gamepadAPI = {
        controller: {},
        turbo: true,
        connect: function (evt) {
            if (navigator.getGamepads()[0] != null) {
                gamepadAPI.controller = navigator.getGamepads()[0]
                gamepadAPI.turbo = true;
            } else if (navigator.getGamepads()[1] != null) {
                gamepadAPI.controller = navigator.getGamepads()[0]
                gamepadAPI.turbo = true;
            } else if (navigator.getGamepads()[2] != null) {
                gamepadAPI.controller = navigator.getGamepads()[0]
                gamepadAPI.turbo = true;
            } else if (navigator.getGamepads()[3] != null) {
                gamepadAPI.controller = navigator.getGamepads()[0]
                gamepadAPI.turbo = true;
            }
            for (let i = 0; i < gamepads.length; i++) {
                if (gamepads[i] === null) {
                    continue;
                }
                if (!gamepads[i].connected) {
                    continue;
                }
            }
        },
        disconnect: function (evt) {
            gamepadAPI.turbo = false;
            delete gamepadAPI.controller;
        },
        update: function () {
            gamepadAPI.controller = navigator.getGamepads()[0]
            gamepadAPI.buttonsCache = [];// clear the buttons cache
            for (var k = 0; k < gamepadAPI.buttonsStatus.length; k++) {// move the buttons status from the previous frame to the cache
                gamepadAPI.buttonsCache[k] = gamepadAPI.buttonsStatus[k];
            }
            gamepadAPI.buttonsStatus = [];// clear the buttons status
            var c = gamepadAPI.controller || {}; // get the gamepad object
            var pressed = [];
            if (c.buttons) {
                for (var b = 0, t = c.buttons.length; b < t; b++) {// loop through buttons and push the pressed ones to the array
                    if (c.buttons[b].pressed) {
                        pressed.push(gamepadAPI.buttons[b]);
                    }
                }
            }
            var axes = [];
            if (c.axes) {
                for (var a = 0, x = c.axes.length; a < x; a++) {// loop through axes and push their values to the array
                    axes.push(c.axes[a].toFixed(2));
                }
            }
            gamepadAPI.axesStatus = axes;// assign received values
            gamepadAPI.buttonsStatus = pressed;
            // //console.log(pressed); // return buttons for debugging purposes
            return pressed;
        },
        buttonPressed: function (button, hold) {
            var newPress = false;
            for (var i = 0, s = gamepadAPI.buttonsStatus.length; i < s; i++) {// loop through pressed buttons
                if (gamepadAPI.buttonsStatus[i] == button) {// if we found the button we're looking for...
                    newPress = true;// set the boolean variable to true
                    if (!hold) {// if we want to check the single press
                        for (var j = 0, p = gamepadAPI.buttonsCache.length; j < p; j++) {// loop through the cached states from the previous frame
                            if (gamepadAPI.buttonsCache[j] == button) { // if the button was already pressed, ignore new press
                                newPress = false;
                            }
                        }
                    }
                }
            }
            return newPress;
        },
        buttons: [
            'A', 'B', 'X', 'Y', 'LB', 'RB', 'Left-Trigger', 'Right-Trigger', 'Back', 'Start', 'Axis-Left', 'Axis-Right', 'DPad-Up', 'DPad-Down', 'DPad-Left', 'DPad-Right', "Power"
        ],
        buttonsCache: [],
        buttonsStatus: [],
        axesStatus: []
    };
    let canvas
    let canvas_context
    let keysPressed = {}
    let FLEX_engine
    let TIP_engine = {}
    let XS_engine
    let YS_engine
    class Point {
        constructor(x, y) {
            this.x = x
            this.y = y
            this.radius = 0
        }
        pointDistance(point) {
            return (new LineOP(this, point, "transparent", 0)).hypotenuse()
        }
    }
    class LineOP {
        constructor(object, target, color, width) {
            this.object = object
            this.target = target
            this.color = color
            this.width = width
        }
        squareDistance() {
            let xdif = this.object.x - this.target.x
            let ydif = this.object.y - this.target.y
            let squareDistance = (xdif * xdif) + (ydif * ydif)
            return squareDistance
        }
        hypotenuse() {
            let xdif = this.object.x - this.target.x
            let ydif = this.object.y - this.target.y
            let hypotenuse = (xdif * xdif) + (ydif * ydif)
            if (hypotenuse < 10000000 - 1) {
                if (hypotenuse > 1000) {
                    return squaretable[`${Math.round(10 * Math.round((hypotenuse * .1)))}`]
                } else {
                    return squaretable[`${Math.round(hypotenuse)}`]
                }
            } else {
                return Math.sqrt(hypotenuse)
            }
        }
        angle() {
            return Math.atan2(this.object.y - this.target.y, this.object.x - this.target.x)
        }
        draw() {
            let linewidthstorage = canvas_context.lineWidth
            canvas_context.strokeStyle = this.color
            canvas_context.lineWidth = this.width
            canvas_context.beginPath()
            canvas_context.moveTo(this.object.x, this.object.y)
            canvas_context.lineTo(this.target.x, this.target.y)
            canvas_context.stroke()
            canvas_context.lineWidth = linewidthstorage
        }
    }
    class Rectangle {
        constructor(x, y, width, height, color, fill = 1, stroke = 0, strokeWidth = 1) {
            this.x = x
            this.y = y
            this.height = height
            this.width = width
            this.color = color
            this.xmom = 0
            this.ymom = 0
            this.stroke = stroke
            this.strokeWidth = strokeWidth
            this.fill = fill
        }
        draw() {
            canvas_context.fillStyle = this.color
            canvas_context.fillRect(this.x, this.y, this.width, this.height)
        }
        move() {
            this.x += this.xmom
            this.y += this.ymom
        }
        isPointInside(point) {
            if (point.x >= this.x) {
                if (point.y >= this.y) {
                    if (point.x <= this.x + this.width) {
                        if (point.y <= this.y + this.height) {
                            return true
                        }
                    }
                }
            }
            return false
        }
        doesPerimeterTouch(point) {
            if (point.x + point.radius >= this.x) {
                if (point.y + point.radius >= this.y) {
                    if (point.x - point.radius <= this.x + this.width) {
                        if (point.y - point.radius <= this.y + this.height) {
                            return true
                        }
                    }
                }
            }
            return false
        }
    }
    class Circle {
        constructor(x, y, radius, color, xmom = 0, ymom = 0, friction = 1, reflect = 0, strokeWidth = 0, strokeColor = "transparent") {
            this.x = x
            this.y = y
            this.radius = radius
            this.color = color
            this.xmom = xmom
            this.ymom = ymom
            this.friction = friction
            this.reflect = reflect
            this.strokeWidth = strokeWidth
            this.strokeColor = strokeColor
        }
        draw() {
            canvas_context.lineWidth = 2
            canvas_context.strokeStyle = "black"
            canvas_context.beginPath();
            if (this.radius > 0) {
                canvas_context.arc(this.x, this.y, this.radius, 0, (Math.PI * 2), true)
                canvas_context.fillStyle = this.color
                canvas_context.fill()
                canvas_context.stroke();
            } else {
                //console.l\og("The circle is below a radius of 0, and has not been drawn. The circle is:", this)
            }
        }
        move() {
            if (this.reflect == 1) {
                if (this.x + this.radius > canvas.width) {
                    if (this.xmom > 0) {
                        this.xmom *= -1
                    }
                }
                if (this.y + this.radius > canvas.height) {
                    if (this.ymom > 0) {
                        this.ymom *= -1
                    }
                }
                if (this.x - this.radius < 0) {
                    if (this.xmom < 0) {
                        this.xmom *= -1
                    }
                }
                if (this.y - this.radius < 0) {
                    if (this.ymom < 0) {
                        this.ymom *= -1
                    }
                }
            }
            this.x += this.xmom
            this.y += this.ymom
        }
        unmove() {
            if (this.reflect == 1) {
                if (this.x + this.radius > canvas.width) {
                    if (this.xmom > 0) {
                        this.xmom *= -1
                    }
                }
                if (this.y + this.radius > canvas.height) {
                    if (this.ymom > 0) {
                        this.ymom *= -1
                    }
                }
                if (this.x - this.radius < 0) {
                    if (this.xmom < 0) {
                        this.xmom *= -1
                    }
                }
                if (this.y - this.radius < 0) {
                    if (this.ymom < 0) {
                        this.ymom *= -1
                    }
                }
            }
            this.x -= this.xmom
            this.y -= this.ymom
        }
        frictiveMove() {
            if (this.reflect == 1) {
                if (this.x + this.radius > canvas.width) {
                    if (this.xmom > 0) {
                        this.xmom *= -1
                    }
                }
                if (this.y + this.radius > canvas.height) {
                    if (this.ymom > 0) {
                        this.ymom *= -1
                    }
                }
                if (this.x - this.radius < 0) {
                    if (this.xmom < 0) {
                        this.xmom *= -1
                    }
                }
                if (this.y - this.radius < 0) {
                    if (this.ymom < 0) {
                        this.ymom *= -1
                    }
                }
            }
            this.x += this.xmom
            this.y += this.ymom
            this.xmom *= this.friction
            this.ymom *= this.friction
        }
        frictiveunMove() {
            if (this.reflect == 1) {
                if (this.x + this.radius > canvas.width) {
                    if (this.xmom > 0) {
                        this.xmom *= -1
                    }
                }
                if (this.y + this.radius > canvas.height) {
                    if (this.ymom > 0) {
                        this.ymom *= -1
                    }
                }
                if (this.x - this.radius < 0) {
                    if (this.xmom < 0) {
                        this.xmom *= -1
                    }
                }
                if (this.y - this.radius < 0) {
                    if (this.ymom < 0) {
                        this.ymom *= -1
                    }
                }
            }
            this.xmom /= this.friction
            this.ymom /= this.friction
            this.x -= this.xmom
            this.y -= this.ymom
        }
        isPointInside(point) {
            this.areaY = point.y - this.y
            this.areaX = point.x - this.x
            if (((this.areaX * this.areaX) + (this.areaY * this.areaY)) <= (this.radius * this.radius)) {
                return true
            }
            return false
        }
        doesPerimeterTouch(point) {
            this.areaY = point.y - this.y
            this.areaX = point.x - this.x
            if (((this.areaX * this.areaX) + (this.areaY * this.areaY)) <= ((this.radius + point.radius) * (this.radius + point.radius))) {
                return true
            }
            return false
        }
    }
    class Terrain {
        constructor(y, color = "white", lineWidth = 5) {
            this.y = y
            this.color = color
            this.lineWidth = lineWidth
        }
        draw() {
            // Add shadow glow to terrain
            canvas_context.shadowBlur = 10
            canvas_context.shadowColor = this.color
            canvas_context.strokeStyle = this.color
            canvas_context.lineWidth = this.lineWidth
            canvas_context.beginPath()
            canvas_context.moveTo(0, this.y)
            canvas_context.lineTo(canvas.width, this.y)
            canvas_context.stroke()
            canvas_context.shadowBlur = 0 // Reset shadow
        }
    }
    class Character {
        constructor(x, y, width, height, color) {
            this.x = x
            this.y = y
            this.width = width
            this.height = height
            this.color = color
            this.xmom = 0
            this.ymom = 0
            this.gravity = 0.6
            this.isOnGround = false

            // Leveling system
            this.level = 1
            this.experience = 0
            this.experienceToNextLevel = 100
            this.expGrowthRate = 1.275 

            // Upgrade system
            this.upgrades = {
                movementSpeed: 1,
                jumpHeight: 1,
                damageScaler: 1,
                attackSpeedScaler: 1,
                maxJumps: 1, // Number of jumps allowed (1 = single jump, 2 = double jump, etc.)
                health: 100,
                maxHealth: 100,
                healthRegen: 0,
                armor: 0,
                piercing: 0,
                knockback: 1 // Base knockback
            }

            // Jump tracking
            this.jumpsRemaining = this.upgrades.maxJumps

            // Base stats
            this.baseMoveSpeed = 5
            this.baseJumpForce = -12
            this.radius = Math.max(width, height) / 2

            // Weapon system
            this.facingDirection = 1 // 1 for right, -1 for left
            this.weapons = []

            // Damage tracking
            this.lastDamageTakenTime = 0
            this.damageCooldown = 250 // milliseconds

            // Statistics tracking
            this.stats = {
                enemiesKilled: 0,
                timeInAir: 0,
                jumps: 0,
                distanceMoved: 0,
                shotsFired: 0,
                shotsHit: 0,
                damageDealt: 0,
                damageTaken: 0,
                startTime: Date.now()
            }
            this.isDead = false
            this.wasInAir = false
            this.wasJumpPressed = false

            // Start with a basic weapon
            this.addWeapon(new Weapon("Basic Shot", {
                damage: 50,
                cooldown: 1000,
                speed: 8,
                pattern: "straight",
                piercing: 0,
                projectileColor: "#ffff00",
                projectileSize: 4,
                projectileCount: 2
            }))

        }

        addGrenadeWep(){

            // Add grenade launcher
            this.addWeapon(new Weapon("Grenade", {
                damage: 250,
                cooldown: 2000,
                speed: 6,
                pattern: "grenade",
                piercing: 0,
                projectileColor: "#ff8800",
                projectileSize: 6,
                special: "grenade",
                projectileCount: 1
            }))

        }
        addMissileWep(){


            // Add homing missile
            this.addWeapon(new Weapon("Missile", {
                damage: 300,
                cooldown: 2500,
                speed: 10,
                pattern: "missile",
                piercing: 0,
                projectileColor: "#ff0088",
                projectileSize: 7,
                special: "missile",
                projectileCount: 1
            }))
        }

        addWaveWep(){

            // Add dual wave shooter
            this.addWeapon(new Weapon("Dual Wave", {
                damage: 1000,
                cooldown: 1000,
                speed: 3,
                pattern: "bigwave",
                piercing: 0,
                projectileColor: "#00ffff",
                projectileSize: 10,
                special: "dualwave",
                projectileCount: 1
            }))
        }

        addWeapon(weapon) {
            this.weapons.push(weapon)
        }

        removeWeapon(weaponName) {
            this.weapons = this.weapons.filter(w => w.name !== weaponName)
        }

        attackAll() {
            let projectiles = []

            for (let weapon of this.weapons) {
                // Apply attack speed scaler to each weapon's cooldown
                let originalCooldown = weapon.cooldown
                weapon.cooldown = weapon.cooldown / this.upgrades.attackSpeedScaler

                let result = weapon.attack(this)
                if (result) {
                    // Handle both single projectiles and arrays of projectiles
                    if (Array.isArray(result)) {
                        projectiles.push(...result)
                    } else {
                        projectiles.push(result)
                    }
                }

                // Restore original cooldown
                weapon.cooldown = originalCooldown
            }

            return projectiles
        }

        addExperience(amount) {
            this.experience += amount

            while (this.experience >= this.experienceToNextLevel) {
                this.levelUp()
            }
        }

        levelUp() {
            this.experience -= this.experienceToNextLevel
            this.level++
            this.experienceToNextLevel = Math.floor(100 * Math.pow(this.expGrowthRate, this.level - 1))

            // Trigger level-up menu
            gamePaused = true
            pauseStartTime = Date.now()
            levelUpMenu.active = true
            levelUpMenu.choices = this.generateStatUpgradeChoices()
            levelUpMenu.selectedIndex = 0

            return true
        }

        generateStatUpgradeChoices() {
            let allChoices = []

            // List of upgradable stats
            const upgradableStats = [
                { name: 'movementSpeed', displayName: 'Movement Speed', multiplier: true },
                { name: 'jumpHeight', displayName: 'Jump Height', multiplier: true },
                { name: 'damageScaler', displayName: 'Damage', multiplier: true },
                { name: 'attackSpeedScaler', displayName: 'Attack Speed', multiplier: true },
                { name: 'maxJumps', displayName: 'Max Jumps', multiplier: false },
                { name: 'maxHealth', displayName: 'Max Health', multiplier: false },
                { name: 'healthRegen', displayName: 'Health Regen', multiplier: false },
                { name: 'armor', displayName: 'Armor', multiplier: false },
                { name: 'piercing', displayName: 'Piercing', multiplier: false },
                { name: 'knockback', displayName: 'Knockback', multiplier: false }
            ]

            // Add stat upgrade choices
            for (let stat of upgradableStats) {
                let currentValue = this.upgrades[stat.name]
                let upgradeAmount

                if (stat.multiplier) {
                    // Damage and attack speed get 12% upgrade, others get 10%
                    if (stat.name === 'damageScaler' || stat.name === 'attackSpeedScaler') {
                        upgradeAmount = currentValue * 0.12
                    } else {
                        upgradeAmount = currentValue * 0.1
                    }
                } else {
                    upgradeAmount = Math.max(currentValue * 0.1, 1)
                }

                allChoices.push({
                    type: 'stat',
                    statName: stat.name,
                    displayName: stat.displayName,
                    currentValue: currentValue,
                    upgradeAmount: upgradeAmount,
                    newValue: currentValue + upgradeAmount
                })
            }

            // List of weapon unlocks
            const weaponUnlocks = [
                {
                    method: 'addGrenadeWep',
                    displayName: 'Grenade Launcher',
                    description: 'Explosive projectiles',
                    alreadyHas: () => this.weapons.some(w => w.name === "Grenade")
                },
                {
                    method: 'addMissileWep',
                    displayName: 'Homing Missile',
                    description: 'Tracks enemies',
                    alreadyHas: () => this.weapons.some(w => w.name === "Missile")
                },
                {
                    method: 'addWaveWep',
                    displayName: 'Dual Wave',
                    description: 'Bidirectional attack',
                    alreadyHas: () => this.weapons.some(w => w.name === "Dual Wave")
                },
                {
                    method: 'addAuraWep',
                    displayName: 'Aura',
                    description: this.weapons.some(w => w.name === "Aura") ? 'Upgrade damage 1.5X' : 'Passive damage field',
                    alreadyHas: () => false // Can always upgrade
                },
                {
                    method: 'addOrbiterWep',
                    displayName: 'Orbiter',
                    description: this.weapons.some(w => w.name === "Orbiter") ? 'Add +1 orbiter' : 'Rotating damage orb',
                    alreadyHas: () => false // Can always add more
                }
            ]

            // Add weapon unlock choices (filter out weapons already at max)
            for (let weapon of weaponUnlocks) {
                allChoices.push({
                    type: 'weapon',
                    method: weapon.method,
                    displayName: weapon.displayName,
                    description: weapon.description,
                    alreadyHas: weapon.alreadyHas()
                })
            }

            // Shuffle and pick 3 random choices
            let shuffled = allChoices.sort(() => Math.random() - 0.5)
            return shuffled.slice(0, 3)
        }

        applyStatUpgrade(choice) {
            if (choice.type === 'stat') {
                // Apply stat upgrade
                this.upgrades[choice.statName] += choice.upgradeAmount

                // If max health was upgraded, also increase current health
                if (choice.statName === 'maxHealth') {
                    this.upgrades.health += choice.upgradeAmount
                }
            } else if (choice.type === 'weapon') {
                // Apply weapon unlock
                this[choice.method]()
            }
        }

        getExpProgress() {
            return this.experience / this.experienceToNextLevel
        }

        getMovementSpeed() {
            return this.baseMoveSpeed * this.upgrades.movementSpeed
        }

        getJumpForce() {
            return this.baseJumpForce * this.upgrades.jumpHeight
        }

        upgradeStats(statName, amount) {
            if (this.upgrades.hasOwnProperty(statName)) {
                this.upgrades[statName] += amount

                // Update maxHealth if health is upgraded
                if (statName === 'health') {
                    this.upgrades.maxHealth += amount
                }

                return true
            }
            return false
        }

        setStat(statName, value) {
            if (this.upgrades.hasOwnProperty(statName)) {
                this.upgrades[statName] = value
                return true
            }
            return false
        }

        applyHealthRegen() {
            if (this.upgrades.healthRegen > 0) {
                this.upgrades.health = Math.min(
                    this.upgrades.health + this.upgrades.healthRegen / 1000,
                    this.upgrades.maxHealth
                )
            }
        }

        takeDamage(amount) {
            let currentTime = Date.now()
            if (currentTime - this.lastDamageTakenTime >= this.damageCooldown) {
                // Apply armor damage reduction (each point of armor reduces damage by 1%)
                // let damageReduction = 1 - (this.upgrades.armor * 0.01)
                let actualDamage = Math.max(2, amount - this.upgrades.armor) // Minimum 3 damage

                this.upgrades.health -= actualDamage
                this.stats.damageTaken += actualDamage
                this.lastDamageTakenTime = currentTime

                if (this.upgrades.health <= 0) {
                    this.upgrades.health = 0
                    this.isDead = true
                    return true // died
                }
            }
            return false
        }

        handleInput() {
            let prevX = this.x

            if (keysPressed['a'] || keysPressed['A']) {
                this.x -= this.getMovementSpeed()
                this.facingDirection = -1
            }
            if (keysPressed['d'] || keysPressed['D']) {
                this.x += this.getMovementSpeed()
                this.facingDirection = 1
            }

            // Multi-jump system
            if (keysPressed['w'] || keysPressed['W'] || keysPressed[' ']) {
                // Check if we can jump
                if (this.jumpsRemaining > 0 && !this.wasJumpPressed) {
                    this.ymom = this.getJumpForce()
                    this.jumpsRemaining--
                    this.isOnGround = false
                    this.stats.jumps++
                    this.wasJumpPressed = true
                }
            } else {
                this.wasJumpPressed = false
            }

            // Track horizontal momentum for grenades and distance
            this.xmom = this.x - prevX
            this.stats.distanceMoved += Math.abs(this.xmom)
        }

        update(groundY) {
            this.ymom += this.gravity
            this.y += this.ymom

            // Track time in air
            if (!this.isOnGround) {
                this.stats.timeInAir += 15 // 15ms per frame
            }

            if (this.y + this.height >= groundY) {
                this.y = groundY - this.height
                this.ymom = 0
                this.isOnGround = true
                // Reset jumps when landing
                this.jumpsRemaining = this.upgrades.maxJumps
            }

            // Pacman-style screen wraparound
            if (this.x + this.width < 0) {
                // Went off left side, appear on right
                this.x = canvas.width
            } else if (this.x > canvas.width) {
                // Went off right side, appear on left
                this.x = -this.width
            }
        }

        getAccuracy() {
            if (this.stats.shotsFired === 0) return 0
            return (this.stats.shotsHit / this.stats.shotsFired) * 100
        }

        getSurvivalTime() {
            if(!gameOver){

                return Math.floor((Date.now() - this.stats.startTime) / 1000)
            }else{
                if(!this.endtime){

             this.endtime = Math.floor((Date.now() - this.stats.startTime) / 1000)
                }
                return this.endtime
            }
        }

        addAuraWep() {
            // Check if aura weapon already exists
            let existingAura = this.weapons.find(w => w.name === "Aura")
            if (existingAura) {
                // Upgrade existing aura (50% more damage)
                existingAura.damage *= 1.5
            } else {
                // Add new aura weapon
                this.addWeapon(new AuraWeapon("Aura", {
                    damage: 2,
                    radius: 100,
                    color: "#00ffff"
                }))
            }
        }

        addOrbiterWep() {
            // Check if orbiter weapon already exists
            let existingOrbiter = this.weapons.find(w => w.name === "Orbiter")
            if (existingOrbiter) {
                // Add another orbiter to existing weapon
                existingOrbiter.addOrbiter()
            } else {
                // Add new orbiter weapon with 1 orb
                this.addWeapon(new OrbiterWeapon("Orbiter", {
                    damage: 175,
                    orbiterCount: 1,
                    orbiterDistance: 70,
                    color: "#0000aa"
                }))
            }
        }

        draw() {
            // Add shadow glow
            canvas_context.shadowBlur = 15
            canvas_context.shadowColor = this.color
            canvas_context.fillStyle = this.color
            canvas_context.fillRect(this.x, this.y, this.width, this.height)
            canvas_context.shadowBlur = 0 // Reset shadow
        }
    }
    class Weapon {
        constructor(name, config = {}) {
            this.name = name
            this.damage = config.damage || 25
            this.cooldown = config.cooldown || 1500
            this.speed = config.speed || 8
            this.pattern = config.pattern || "straight"
            this.piercing = config.piercing || 0
            this.projectileColor = config.projectileColor || "#ffff00"
            this.projectileSize = config.projectileSize || 4
            this.special = config.special || null // grenade, missile, dualwave
            this.projectileCount = config.projectileCount || 1

            // Individual weapon timing
            this.lastAttackTime = Date.now()
            this.currentProjectileIndex = 0
        }

        canAttack() {
            let currentTime = Date.now()
            let timeSinceLastCycle = currentTime - this.lastAttackTime
            let projectileInterval = this.cooldown / this.projectileCount
            let nextProjectileTime = projectileInterval * (this.currentProjectileIndex + 1)

            // Check if enough time has passed for the next projectile
            if (timeSinceLastCycle >= nextProjectileTime) {
                return true
            }

            return false
        }

        attack(character) {
            if (!this.canAttack()) return null

            let damage = this.damage * character.upgrades.damageScaler
            let piercing = this.piercing + character.upgrades.piercing
            let knockback = character.upgrades.knockback
            let projectile = null

            // Special attack types
            if (this.special === "grenade") {
                projectile = this.createGrenade(character, damage, piercing, knockback)
                character.stats.shotsFired++
            } else if (this.special === "missile") {
                projectile = this.createMissile(character, damage, piercing, knockback)
                character.stats.shotsFired++
            } else if (this.special === "dualwave") {
                projectile = this.createDualWave(character, damage, piercing, knockback)
                character.stats.shotsFired += 2 // Two projectiles
            } else {
                // Standard projectile
                projectile = new Projectile(
                    character.x + character.width/2,
                    character.y + character.height/2,
                    character.facingDirection,
                    damage,
                    this.speed,
                    this.pattern,
                    piercing,
                    knockback
                )
                projectile.color = this.projectileColor
                projectile.radius = this.projectileSize
                character.stats.shotsFired++
            }

            // Increment projectile index
            this.currentProjectileIndex++

            // Reset cycle when all projectiles have been fired
            if (this.currentProjectileIndex >= this.projectileCount) {
                this.currentProjectileIndex = 0
                // Add full cooldown to last attack time (prevents immediate firing)
                this.lastAttackTime += this.cooldown
            }

            return projectile
        }

        createGrenade(character, damage, piercing, knockback) {
            let projectile = new Projectile(
                character.x + character.width/2,
                character.y + character.height/2,
                -character.facingDirection, // backwards
                damage,
                this.speed,
                "grenade",
                piercing,
                knockback
            )
            projectile.color = this.projectileColor
            projectile.radius = this.projectileSize

            // Track player momentum and throw backwards
            projectile.xmom = -character.facingDirection * this.speed + (character.xmom || 0) * 0.5
            projectile.ymom = -8 // Initial upward velocity
            projectile.gravity = 0.4
            projectile.maxBounces = 2

            // Explosion properties
            projectile.explosionRadius = 80
            projectile.explosionDamage = damage * 1.5 // 50% more damage on explosion

            this.lastAttackTime = Date.now()
            return projectile
        }

        createMissile(character, damage, piercing, knockback) {
            let projectile = new Projectile(
                character.x + character.width/2,
                character.y, // Top of character
                character.facingDirection,
                damage,
                this.speed,
                "missile",
                piercing,
                knockback
            )
            projectile.color = this.projectileColor
            projectile.radius = this.projectileSize

            // Homing missile properties
            projectile.isHoming = true
            projectile.homingSpeed = 0.4
            projectile.xmom = 0
            projectile.ymom = -3 // Start going up

            // Explosion properties
            projectile.explosionRadius = 60
            projectile.explosionDamage = damage

            this.lastAttackTime = Date.now()
            return projectile
        }

        createDualWave(character, damage, piercing, knockback) {
            // Create two projectiles going in opposite directions
            let projectiles = []

            for (let dir of [-1, 1]) {
                let projectile = new Projectile(
                    character.x + character.width/2,
                    character.y + character.height/2,
                    dir,
                    damage,
                    this.speed,
                    "bigwave",
                    piercing,
                    knockback
                )
                projectile.color = this.projectileColor
                projectile.radius = this.projectileSize
                projectile.waveAmplitude = 50 // 100px total amplitude
                projectile.waveFrequency = 0.09
                projectiles.push(projectile)
            }

            this.lastAttackTime = Date.now()
            return projectiles
        }
    }
    class AuraWeapon {
        constructor(name, config = {}) {
            this.name = name
            this.damage = config.damage || 0.1
            this.radius = config.radius || 80
            this.color = config.color || "#00ffff"
            this.type = "aura"
        }

        // Aura doesn't use attack method like normal weapons
        attack(character) {
            return null
        }

        applyDamage(character, quadtree) {
            let centerX = character.x + character.width / 2
            let centerY = character.y + character.height / 2
            let totalDamage = 0

            // Query quadtree for enemies within aura radius
            let queryRange = {
                x: centerX - this.radius,
                y: centerY - this.radius,
                width: this.radius * 2,
                height: this.radius * 2
            }
            let nearbyEnemies = quadtree.query(queryRange)

            for (let enemy of nearbyEnemies) {
                if (enemy.dead) continue

                let dx = (enemy.x + enemy.width / 2) - centerX
                let dy = (enemy.y + enemy.height / 2) - centerY
                let dist = Math.sqrt(dx * dx + dy * dy)

                if (dist <= this.radius) {
                    let auraDamage = this.damage * character.upgrades.damageScaler
                    enemy.takeDamage(auraDamage)
                    totalDamage += auraDamage
                }
            }

            return totalDamage
        }

        draw(character) {
            // Draw aura circle (semi-transparent) with glow
            canvas_context.shadowBlur = 20
            canvas_context.shadowColor = this.color
            canvas_context.strokeStyle = this.color
            canvas_context.globalAlpha = 0.3
            canvas_context.lineWidth = 2
            canvas_context.beginPath()
            canvas_context.arc(
                character.x + character.width / 2,
                character.y + character.height / 2,
                this.radius,
                0,
                Math.PI * 2
            )
            canvas_context.stroke()
            canvas_context.globalAlpha = 1
            canvas_context.shadowBlur = 0 // Reset shadow
        }
    }

    class OrbiterWeapon {
        constructor(name, config = {}) {
            this.name = name
            this.damage = config.damage || 10
            this.orbiterDistance = config.orbiterDistance || 60
            this.color = config.color || "#0000aa"
            this.type = "orbiter"
            this.orbiterCount = config.orbiterCount || 1
            this.orbiters = []
            this.hitCooldown = 100 // ms between hits on same enemy

            // Initialize orbiters
            for (let i = 0; i < this.orbiterCount; i++) {
                this.orbiters.push({
                    index: i,
                    x: 0,
                    y: 0,
                    radius: 9,
                    lastHitTimes: new Map()
                })
            }
        }

        addOrbiter() {
            this.orbiterCount++
            this.orbiters.push({
                index: this.orbiterCount - 1,
                x: 0,
                y: 0,
                radius: 9,
                lastHitTimes: new Map()
            })
        }

        // Orbiter doesn't use attack method like normal weapons
        attack(character) {
            return null
        }

        update(character, frameCount) {
            // Update all orbiter positions
            for (let i = 0; i < this.orbiters.length; i++) {
                let orbiter = this.orbiters[i]
                let angle = (frameCount * 0.05) + (i * (Math.PI * 2 / this.orbiterCount))
                let centerX = character.x + character.width / 2
                let centerY = character.y + character.height / 2

                orbiter.x = centerX + Math.cos(angle) * this.orbiterDistance
                orbiter.y = centerY + Math.sin(angle) * this.orbiterDistance
            }
        }

        checkCollisions(character, quadtree) {
            let totalDamage = 0

            for (let orbiter of this.orbiters) {
                // Query quadtree for enemies near this orbiter
                let searchRadius = orbiter.radius + 30
                let queryRange = {
                    x: orbiter.x - searchRadius,
                    y: orbiter.y - searchRadius,
                    width: searchRadius * 2,
                    height: searchRadius * 2
                }
                let nearbyEnemies = quadtree.query(queryRange)

                for (let enemy of nearbyEnemies) {
                    if (enemy.dead) continue

                    let dx = (enemy.x + enemy.width / 2) - orbiter.x
                    let dy = (enemy.y + enemy.height / 2) - orbiter.y
                    let dist = Math.sqrt(dx * dx + dy * dy)

                    if (dist < orbiter.radius + enemy.radius) {
                        // Check cooldown for this specific enemy
                        let currentTime = Date.now()
                        let lastHit = orbiter.lastHitTimes.get(enemy) || 0

                        if (currentTime - lastHit >= this.hitCooldown) {
                            orbiter.lastHitTimes.set(enemy, currentTime)
                            let damage = this.damage * character.upgrades.damageScaler
                            enemy.takeDamage(damage)
                            totalDamage += damage
                        }
                    }
                }
            }

            return totalDamage
        }

        draw() {
            // Add shadow glow for orbiters
            canvas_context.shadowBlur = 20
            canvas_context.shadowColor = this.color

            for (let orbiter of this.orbiters) {
                // Outer glow
                canvas_context.fillStyle = "#4444ff"
                canvas_context.globalAlpha = 0.5
                canvas_context.beginPath()
                canvas_context.arc(orbiter.x, orbiter.y, orbiter.radius + 3, 0, Math.PI * 2)
                canvas_context.fill()
                canvas_context.globalAlpha = 1

                // Main orb
                canvas_context.fillStyle = this.color
                canvas_context.beginPath()
                canvas_context.arc(orbiter.x, orbiter.y, orbiter.radius, 0, Math.PI * 2)
                canvas_context.fill()

                // Inner highlight
                canvas_context.fillStyle = "#6666ff"
                canvas_context.beginPath()
                canvas_context.arc(orbiter.x - 2, orbiter.y - 2, orbiter.radius / 3, 0, Math.PI * 2)
                canvas_context.fill()
            }

            canvas_context.shadowBlur = 0 // Reset shadow
        }
    }

    class Projectile {
        constructor(x, y, direction, damage, speed = 8, patternType = "straight", piercing = 0, knockback = 0) {
            this.x = x
            this.y = y
            this.direction = direction // 1 for right, -1 for left
            this.damage = damage
            this.speed = speed
            this.patternType = patternType
            this.radius = 4
            this.color = "#ffff00"
            this.dead = false
            this.lifetime = 0
            this.maxLifetime = 360 // frames (about 3 seconds at 60fps)

            // Piercing system
            this.piercing = piercing
            this.enemiesHit = []

            // Knockback
            this.knockback = knockback

            // Pattern-specific properties
            this.baseY = y
            this.waveAmplitude = 30
            this.waveFrequency = 0.1

            // Grenade properties
            this.xmom = 0
            this.ymom = 0
            this.gravity = 0
            this.bounceCount = 0
            this.maxBounces = 0

            // Missile properties
            this.isHoming = false
            this.homingSpeed = 0.3
            this.targetEnemy = null

            // Explosion properties (for grenades)
            this.explosionRadius = 0
            this.explosionDamage = 0
            this.shouldExplode = false // Flag for creating visual explosion
        }

        update(groundY, enemies) {
            this.lifetime++

            // Skip lifetime check for homing missiles
            if (!this.isHoming && this.lifetime > this.maxLifetime) {
                this.dead = true
                return
            }

            // Homing missile behavior
            if (this.isHoming && enemies) {
                // Find nearest enemy if no target or target is dead
                if (!this.targetEnemy || this.targetEnemy.dead) {
                    let nearestDist = Infinity
                    for (let enemy of enemies) {
                        if (enemy.dead) continue
                        let dx = enemy.x + enemy.width/2 - this.x
                        let dy = enemy.y + enemy.height/2 - this.y
                        let dist = Math.sqrt(dx*dx + dy*dy)
                        if (dist < nearestDist) {
                            nearestDist = dist
                            this.targetEnemy = enemy
                        }
                    }
                }

                // Home toward target
                if (this.targetEnemy && !this.targetEnemy.dead) {
                    let dx = this.targetEnemy.x + this.targetEnemy.width/2 - this.x
                    let dy = this.targetEnemy.y + this.targetEnemy.height/2 - this.y
                    let angle = Math.atan2(dy, dx)

                    // Gradually adjust velocity toward target
                    this.xmom += Math.cos(angle) * this.homingSpeed
                    this.ymom += Math.sin(angle) * this.homingSpeed

                    // Apply 1% friction to help converge on target
                    this.xmom *= 0.99
                    this.ymom *= 0.99

                    // Limit speed
                    let currentSpeed = Math.sqrt(this.xmom * this.xmom + this.ymom * this.ymom)
                    if (currentSpeed > this.speed) {
                        this.xmom = (this.xmom / currentSpeed) * this.speed
                        this.ymom = (this.ymom / currentSpeed) * this.speed
                    }
                }

                this.x += this.xmom
                this.y += this.ymom
                return
            }

            // Grenade behavior
            if (this.patternType === "grenade") {
                this.ymom += this.gravity
                this.x += this.xmom
                this.y += this.ymom

                // Bounce on ground
                if (groundY && this.y + this.radius >= groundY) {
                    if (this.bounceCount < this.maxBounces) {
                        this.y = groundY - this.radius
                        this.ymom *= -0.6
                        this.xmom *= 0.8
                        this.bounceCount++
                    } else {
                        // Explode! Damage all enemies in explosion radius
                        if (this.explosionRadius > 0 && enemies) {
                            for (let enemy of enemies) {
                                if (enemy.dead) continue

                                let dx = (enemy.x + enemy.width/2) - this.x
                                let dy = (enemy.y + enemy.height/2) - this.y
                                let dist = Math.sqrt(dx*dx + dy*dy)

                                if (dist <= this.explosionRadius) {
                                    enemy.takeDamage(this.explosionDamage)
                                }
                            }
                        }
                        this.shouldExplode = true
                        this.dead = true
                    }
                }
                return
            }

            switch(this.patternType) {
                case "straight":
                    this.x += this.speed * this.direction
                    break
                case "wave":
                    this.x += this.speed * this.direction
                    this.y = this.baseY + Math.sin(this.lifetime * this.waveFrequency) * this.waveAmplitude
                    break
                case "bigwave":
                    this.x += this.speed * this.direction
                    this.y = this.baseY + Math.sin(this.lifetime * this.waveFrequency) * this.waveAmplitude
                    break
                case "arc":
                    this.x += this.speed * this.direction
                    this.y = this.baseY - Math.abs(Math.sin((this.lifetime / this.maxLifetime) * Math.PI)) * 50
                    break
            }

            // Remove if off screen (1280x720 playable area)
            // Note: missiles and grenades return early above, so this only affects regular projectiles
            if (this.x < 0 || this.x > 1280 || this.y < 0 || this.y > 720) {
                this.dead = true
            }
        }

        checkCollision(enemy) {
            if (enemy.dead || this.dead) return false

            // Don't hit the same enemy twice
            if (this.enemiesHit.includes(enemy)) return false

            let dx = (enemy.x + enemy.width/2) - this.x
            let dy = (enemy.y + enemy.height/2) - this.y
            let dist = Math.sqrt(dx*dx + dy*dy)

            if (dist < this.radius + enemy.radius) {
                this.enemiesHit.push(enemy)

                // Die if we've hit more enemies than we can pierce
                // piercing 0 means hit 1 enemy, piercing 1 means hit 2 enemies, etc.
                if (this.enemiesHit.length > this.piercing) {
                    // Create explosion for missiles and grenades
                    if (this.isHoming || this.patternType === "grenade") {
                        this.shouldExplode = true
                    }
                    this.dead = true
                }

                return true
            }

            return false
        }

        draw() {
            if (this.dead) return

            // Add shadow glow
            canvas_context.shadowBlur = 10
            canvas_context.shadowColor = this.color
            canvas_context.fillStyle = this.color
            canvas_context.beginPath()
            canvas_context.arc(this.x, this.y, this.radius, 0, Math.PI * 2)
            canvas_context.fill()
            canvas_context.shadowBlur = 0 // Reset shadow
        }
    }
    class Quadtree {
        constructor(bounds, capacity = 4) {
            this.bounds = bounds // {x, y, width, height}
            this.capacity = capacity
            this.objects = []
            this.divided = false
            this.northeast = null
            this.northwest = null
            this.southeast = null
            this.southwest = null
        }

        subdivide() {
            let x = this.bounds.x
            let y = this.bounds.y
            let w = this.bounds.width / 2
            let h = this.bounds.height / 2

            this.northeast = new Quadtree({x: x + w, y: y, width: w, height: h}, this.capacity)
            this.northwest = new Quadtree({x: x, y: y, width: w, height: h}, this.capacity)
            this.southeast = new Quadtree({x: x + w, y: y + h, width: w, height: h}, this.capacity)
            this.southwest = new Quadtree({x: x, y: y + h, width: w, height: h}, this.capacity)
            this.divided = true
        }

        insert(object) {
            // Object must have x, y, and radius properties
            if (!this.contains(object)) {
                return false
            }

            if (this.objects.length < this.capacity) {
                this.objects.push(object)
                return true
            }

            if (!this.divided) {
                this.subdivide()
            }

            return (this.northeast.insert(object) ||
                    this.northwest.insert(object) ||
                    this.southeast.insert(object) ||
                    this.southwest.insert(object))
        }

        contains(object) {
            return (object.x - object.radius >= this.bounds.x &&
                    object.x + object.radius < this.bounds.x + this.bounds.width &&
                    object.y - object.radius >= this.bounds.y &&
                    object.y + object.radius < this.bounds.y + this.bounds.height)
        }

        query(range, found = []) {
            // Range should be {x, y, width, height}
            if (!this.intersects(range)) {
                return found
            }

            for (let obj of this.objects) {
                if (this.objectInRange(obj, range)) {
                    found.push(obj)
                }
            }

            if (this.divided) {
                this.northwest.query(range, found)
                this.northeast.query(range, found)
                this.southwest.query(range, found)
                this.southeast.query(range, found)
            }

            return found
        }

        intersects(range) {
            return !(range.x > this.bounds.x + this.bounds.width ||
                     range.x + range.width < this.bounds.x ||
                     range.y > this.bounds.y + this.bounds.height ||
                     range.y + range.height < this.bounds.y)
        }

        objectInRange(obj, range) {
            return (obj.x + obj.radius >= range.x &&
                    obj.x - obj.radius <= range.x + range.width &&
                    obj.y + obj.radius >= range.y &&
                    obj.y - obj.radius <= range.y + range.height)
        }
    }

    class Explosion {
        constructor(x, y, maxRadius, color = "#ff8800") {
            this.x = x
            this.y = y
            this.maxRadius = maxRadius
            this.radius = 0
            this.color = color
            this.lifetime = 0
            this.maxLifetime = 20 // frames
            this.dead = false
        }

        update() {
            this.lifetime++

            // Expand quickly then fade
            if (this.lifetime < this.maxLifetime / 2) {
                this.radius = (this.lifetime / (this.maxLifetime / 2)) * this.maxRadius
            } else {
                this.radius = this.maxRadius
            }

            if (this.lifetime >= this.maxLifetime) {
                this.dead = true
            }
        }

        draw() {
            if (this.dead) return

            let alpha = 1 - (this.lifetime / this.maxLifetime)

            // Add shadow glow for explosion
            canvas_context.shadowBlur = 25
            canvas_context.shadowColor = this.color

            // Outer ring (orange/red)
            canvas_context.fillStyle = this.color + Math.floor(alpha * 255).toString(16).padStart(2, '0')
            canvas_context.beginPath()
            canvas_context.arc(this.x, this.y, this.radius, 0, Math.PI * 2)
            canvas_context.fill()

            // Inner ring (yellow/white)
            canvas_context.fillStyle = "#ffff00" + Math.floor(alpha * 200).toString(16).padStart(2, '0')
            canvas_context.beginPath()
            canvas_context.arc(this.x, this.y, this.radius * 0.6, 0, Math.PI * 2)
            canvas_context.fill()

            // Core (white)
            canvas_context.fillStyle = "#ffffff" + Math.floor(alpha * 255).toString(16).padStart(2, '0')
            canvas_context.beginPath()
            canvas_context.arc(this.x, this.y, this.radius * 0.3, 0, Math.PI * 2)
            canvas_context.fill()

            canvas_context.shadowBlur = 0 // Reset shadow
        }
    }
    class Particle {
        constructor(x, y, color) {
            this.x = x
            this.y = y
            this.radius = Math.random() * 3 + 2
            this.color = color
            this.xmom = (Math.random() - 0.5) * 8
            this.ymom = (Math.random() - 0.5) * 8
            this.gravity = 0.3
            this.friction = 0.98
            this.lifetime = 0
            this.maxLifetime = 60 + Math.floor(Math.random() * 40)
            this.dead = false
        }

        update() {
            this.lifetime++
            if (this.lifetime >= this.maxLifetime) {
                this.dead = true
                return
            }

            this.xmom *= this.friction
            this.ymom *= this.friction
            this.ymom += this.gravity

            this.x += this.xmom
            this.y += this.ymom
        }

        draw() {
            if (this.dead) return

            let alpha = 1 - (this.lifetime / this.maxLifetime)
            // Add shadow glow
            canvas_context.shadowBlur = 12
            canvas_context.shadowColor = this.color
            canvas_context.fillStyle = this.color
            canvas_context.globalAlpha = alpha
            canvas_context.beginPath()
            canvas_context.arc(this.x, this.y, this.radius, 0, Math.PI * 2)
            canvas_context.fill()
            canvas_context.globalAlpha = 1 // Reset
            canvas_context.shadowBlur = 0 // Reset shadow
        }
    }

    class ExperienceOrb {
        constructor(x, y, expValue) {
            this.x = x
            this.y = y
            this.expValue = expValue
            this.radius = 6
            this.color = "#00ff00"
            this.ymom = -2
            this.xmom = (Math.random() - 0.5) * 4
            this.gravity = 0.3
            this.friction = 0.95
            this.collected = false
            this.magnetRange = 100
            this.magnetSpeed = 3
        }

        update(player, groundY) {
            if (this.collected) return

            let dx = player.x + player.width/2 - this.x
            let dy = player.y + player.height/2 - this.y
            let dist = Math.sqrt(dx*dx + dy*dy)

            if (dist < this.magnetRange) {
                let angle = Math.atan2(dy, dx)
                this.x += Math.cos(angle) * this.magnetSpeed
                this.y += Math.sin(angle) * this.magnetSpeed
            } else {
                this.ymom += this.gravity
                this.x += this.xmom
                this.y += this.ymom

                if (this.y + this.radius >= groundY) {
                    this.y = groundY - this.radius
                    this.ymom *= -0.5
                    this.xmom *= this.friction
                    if (Math.abs(this.ymom) < 0.5) {
                        this.ymom = 0
                    }
                }
            }

            if (dist < this.radius + player.radius) {
                player.addExperience(this.expValue)
                this.collected = true
            }
        }

        draw() {
            if (this.collected) return

            canvas_context.fillStyle = this.color
            canvas_context.beginPath()
            canvas_context.arc(this.x, this.y, this.radius, 0, Math.PI * 2)
            canvas_context.fill()
        }
    }
    class Enemy {
        constructor(x, y, width, height, color, health = 50) {
            this.x = x
            this.y = y
            this.width = width
            this.height = height
            this.color = color
            this.health = health
            this.maxHealth = health
            this.dead = false
            this.xmom = 0
            this.ymom = 0
            this.gravity = 0.6
            this.radius = Math.max(width, height) / 2
            this.expDrop = Math.floor(health / 2)
            this.speed = 1.5 // Base movement speed
            this.contactDamage = 5
        }

        takeDamage(amount) {
            this.health -= amount
            if (this.health <= 0) {
                this.health = 0
                this.dead = true
                return true
            }
            return false
        }

        dropExperience(swarmNumber = 0) {
            let orbs = []
            // Create fewer orbs during swarms (30, then 35, 40, 45, etc.)
            let divisor = 30 + (swarmNumber * 5)
            let orbCount = Math.floor(this.expDrop / divisor) + 1

            // Distribute exp without rounding loss
            let baseExpPerOrb = Math.floor(this.expDrop / orbCount)
            let remainder = this.expDrop % orbCount

            // Create orbs with varied amounts to total exactly expDrop
            for (let i = 0; i < orbCount; i++) {
                let expValue = baseExpPerOrb + (i < remainder ? 1 : 0)
                orbs.push(new ExperienceOrb(
                    this.x + this.width/2,
                    this.y + this.height/2,
                    expValue
                ))
            }

            return orbs
        }

        moveTowards(target) {
            if (this.dead) return

            let dx = (target.x + target.width/2) - (this.x + this.width/2)
            let dy = (target.y + target.height/2) - (this.y + this.height/2)
            let distance = Math.sqrt(dx*dx + dy*dy)

            if (distance > 0) {
                // Blend toward target velocity, preserving knockback momentum
                let targetXmom = (dx / distance) * this.speed
                this.xmom = this.xmom * 0.7 + targetXmom * 0.3
            }
        }

        update(groundY, player) {
            if (this.dead) return

            // Move towards player
            if (player) {
                this.moveTowards(player)
            }

            // Apply horizontal movement
            this.x += this.xmom

            // Apply friction to horizontal momentum (from knockback)
            this.xmom *= 0.92

            // Apply gravity
            this.ymom += this.gravity
            this.y += this.ymom

            // Ground collision
            if (this.y + this.height >= groundY) {
                this.y = groundY - this.height
                this.ymom = 0
            }
        }

        checkPlayerCollision(player) {
            if (this.dead) return false

            // Check if enemy touches player
            if (this.x < player.x + player.width &&
                this.x + this.width > player.x &&
                this.y < player.y + player.height &&
                this.y + this.height > player.y) {
                return true
            }
            return false
        }

        checkEnemyCollision(otherEnemy) {
            if (this.dead || otherEnemy.dead) return false
            if (this === otherEnemy) return false

            // Check if enemies overlap
            if (this.x < otherEnemy.x + otherEnemy.width &&
                this.x + this.width > otherEnemy.x &&
                this.y < otherEnemy.y + otherEnemy.height &&
                this.y + this.height > otherEnemy.y) {
                return true
            }
            return false
        }

        resolvePlayerCollision(player) {
            // Push enemy away from player
            let centerX = this.x + this.width/2
            let centerY = this.y + this.height/2
            let playerCenterX = player.x + player.width/2
            let playerCenterY = player.y + player.height/2

            let dx = centerX - playerCenterX
            let dy = centerY - playerCenterY
            let distance = Math.sqrt(dx*dx + dy*dy)

            if (distance > 0) {
                // Push enemy away
                let pushX = (dx / distance) * 2
                let pushY = (dy / distance) * 2
                this.x += pushX
                this.y += pushY
            }
        }

        resolveEnemyCollision(otherEnemy) {
            // Push enemies apart, with vertical floating effect
            let centerX = this.x + this.width/2
            let centerY = this.y + this.height/2
            let otherCenterX = otherEnemy.x + otherEnemy.width/2
            let otherCenterY = otherEnemy.y + otherEnemy.height/2

            let dx = centerX - otherCenterX
            let dy = centerY - otherCenterY
            let distance = Math.sqrt(dx*dx + dy*dy)

            if (distance > 0) {
                // Push apart with emphasis on vertical movement
                let pushX = (dx / distance) * 0.5
                let pushY = (dy / distance) * 1.5 // More vertical push for "floating" effect

                this.x += pushX
                this.y += pushY
                otherEnemy.x -= pushX
                otherEnemy.y -= pushY
            }
        }

        draw() {
            if (this.dead) return

            // Add shadow glow
            canvas_context.shadowBlur = 15
            canvas_context.shadowColor = this.color
            canvas_context.fillStyle = this.color
            canvas_context.fillRect(this.x, this.y, this.width, this.height)
            canvas_context.shadowBlur = 0 // Reset shadow

            let healthBarWidth = this.width
            let healthBarHeight = 4
            let healthPercent = this.health / this.maxHealth

            canvas_context.fillStyle = "red"
            canvas_context.fillRect(this.x, this.y - 8, healthBarWidth, healthBarHeight)

            canvas_context.fillStyle = "green"
            canvas_context.fillRect(this.x, this.y - 8, healthBarWidth * healthPercent, healthBarHeight)
        }
    }
    function setUp(canvas_pass, style = "#090909") {
        canvas = canvas_pass
        canvas_context = canvas.getContext('2d');
        canvas.style.background = style
        window.setInterval(function () {
            main()
        }, 15)
        document.addEventListener('keydown', (event) => {
            keysPressed[event.key] = true; //adds key to list of pressed
        });
        document.addEventListener('keyup', (event) => {
            delete keysPressed[event.key]; //for removing key from list of pressed
        });
        window.addEventListener('pointerdown', e => {
            FLEX_engine = canvas.getBoundingClientRect();
            XS_engine = e.clientX - FLEX_engine.left;
            YS_engine = e.clientY - FLEX_engine.top;
            TIP_engine.x = XS_engine
            TIP_engine.y = YS_engine
            TIP_engine.body = TIP_engine

            // Check for draggable images
            if (window.risoImages) {
                for (let i = window.risoImages.length - 1; i >= 0; i--) {
                    if (window.risoImages[i].isPointInside(XS_engine, YS_engine)) {
                        window.risoImages[i].startDrag(XS_engine, YS_engine)
                        // Move clicked image to end of array (render on top)
                        let img = window.risoImages.splice(i, 1)[0]
                        window.risoImages.push(img)
                        break
                    }
                }
            }
        });
        window.addEventListener('pointermove', continued_stimuli);

        window.addEventListener('pointerup', e => {
            // Update TIP_engine with current pointer position
            FLEX_engine = canvas.getBoundingClientRect();
            XS_engine = e.clientX - FLEX_engine.left;
            YS_engine = e.clientY - FLEX_engine.top;
            TIP_engine.x = XS_engine
            TIP_engine.y = YS_engine

            // Check for level-up menu clicks
            if (gamePaused && levelUpMenu.active) {
                // Calculate menu dimensions
                let menuWidth = 600
                let menuHeight = 400
                let menuX = (canvas.width - menuWidth) / 2
                let menuY = (canvas.height - menuHeight) / 2
                let choiceHeight = 80
                let choiceSpacing = 10
                let choiceStartY = menuY + 120

                // Check which choice was clicked
                for (let i = 0; i < levelUpMenu.choices.length; i++) {
                    let choiceX = menuX + 20
                    let choiceY = choiceStartY + i * (choiceHeight + choiceSpacing)
                    let choiceWidth = menuWidth - 40

                    // Check if click is within this choice box
                    if (TIP_engine.x >= choiceX && TIP_engine.x <= choiceX + choiceWidth &&
                        TIP_engine.y >= choiceY && TIP_engine.y <= choiceY + choiceHeight) {
                        selectMenuChoice(i)
                        return
                    }
                }
            }

            // Stop dragging all images
            if (window.risoImages) {
                window.risoImages.forEach(img => img.stopDrag())
            }
        })
        function continued_stimuli(e) {
            FLEX_engine = canvas.getBoundingClientRect();
            XS_engine = e.clientX - FLEX_engine.left;
            YS_engine = e.clientY - FLEX_engine.top;
            TIP_engine.x = XS_engine
            TIP_engine.y = YS_engine
            TIP_engine.body = TIP_engine

            // Update dragging images
            if (window.risoImages) {
                window.risoImages.forEach(img => img.drag(XS_engine, YS_engine))
            }
        }
    }

    Number.prototype.between = function (a, b, inclusive) {
        var min = Math.min(a, b),
            max = Math.max(a, b);
        return inclusive ? this >= min && this <= max : this > min && this < max;
    }

    let setup_canvas = document.getElementById('canvas') //getting canvas from document


    // Game objects
    let ground = new Terrain(500, "white", 5)
    let player = new Character(640 - 8, 500 - 32, 16, 32, "white")

    let enemies = []
    let frameCount = 0
    let experienceOrbs = []
    let projectiles = []
    let explosions = []
    let particles = []

    // Level-up menu system
    let gamePaused = false
    let pauseStartTime = 0
    let levelUpMenu = {
        active: false,
        choices: [],
        selectedIndex: 0
    }

    // Death state
    let gameOver = false
    let deathAnimationComplete = false

    // Enemy spawning system
    let enemySpawnInterval = 2000 // milliseconds between spawns
    let lastEnemySpawnTime = Date.now()
    let minDistanceFromPlayer = 250 // Don't spawn within this distance //was 150

    // Swarm spawn system
    let swarmActive = false
    let swarmStartTime = 0
    let swarmNumber = 0 // Tracks which swarm we're on (1st, 2nd, 3rd, etc.)
    let enemiesKilledSinceLastSwarm = 0
    let swarmTriggerInterval = 50 // Starts at 50, increases by 20 per swarm
    let swarmSpawnInterval = 250 // Spawn every 0.25 seconds during swarm
    let normalSpawnInterval = 2000 // Normal spawn interval

    function spawnEnemy() {
        let attempts = 0
        let maxAttempts = 10
        let validPosition = false
        let spawnX, spawnY

        // Try to find a valid spawn position
        while (!validPosition && attempts < maxAttempts) {
            // Random x position within canvas bounds
            spawnX = Math.random() * (canvas.width - 60) + 30

            // Random y position (above ground, within upper portion of canvas)
            spawnY = Math.random() * (ground.y - 100) + 50

            // Check distance from player center
            let playerCenterX = player.x + player.width / 2
            let playerCenterY = player.y + player.height / 2
            let dx = spawnX - playerCenterX
            let dy = spawnY - playerCenterY
            let distance = Math.sqrt(dx * dx + dy * dy)

            if (distance >= minDistanceFromPlayer) {
                validPosition = true
            }

            attempts++
        }

        // Only spawn if we found a valid position
        if (validPosition) {
            // Uniform enemy properties
            let size = 25 // Fixed size
            let baseHealth = 50 // Base health

            // Scale health based on enemies killed (0.09 to 0.1 multiplier per kill)
            let healthScaling = 0.09 + Math.random() * 0.01 // Random between 0.09 and 0.1
            let health = baseHealth * (1 + (player.stats.enemiesKilled * healthScaling))

            // Swarm enemies are orange, normal enemies are red
            let color = swarmActive ? "#ff8800" : "#ff0000"

            // Swarm enemies are stronger: 2x health, 5% bigger
            if (swarmActive) {
                health *= 2
                size *= 1.05
            }

            let enemy = new Enemy(spawnX, spawnY, size, size, color, health)

            // Swarm enemies: 2.5x exp, 10% faster, +1 damage
            if (swarmActive) {
                enemy.expDrop = Math.floor(enemy.expDrop * 2.5)
                enemy.speed *= 1.1
                enemy.contactDamage += 1
            }

            enemies.push(enemy)
        }
    }

    function createDeathParticles(character) {
        let particleCount = 30
        let centerX = character.x + character.width / 2
        let centerY = character.y + character.height / 2

        for (let i = 0; i < particleCount; i++) {
            particles.push(new Particle(centerX, centerY, character.color))
        }
    }

    function main() {
        canvas_context.clearRect(0,0,canvas.width, canvas.height)

        // Handle death state
        if (gameOver) {
            // Only update particles briefly for death animation
            if (!deathAnimationComplete) {
                let allParticlesDead = true
                for (let i = particles.length - 1; i >= 0; i--) {
                    particles[i].update()
                    if (!particles[i].dead) {
                        allParticlesDead = false
                    }
                    if (particles[i].dead) {
                        particles.splice(i, 1)
                    }
                }

                // After particles finish, freeze everything
                if (allParticlesDead || particles.length === 0) {
                    deathAnimationComplete = true
                }
            }

            // Draw game over screen (completely frozen)
            drawGameOver()

            // Check for restart
            if (keysPressed['r'] || keysPressed['R']) {
                restartGame()
            }

            return // Skip all game updates
        }

        // Handle level-up menu if active
        if (gamePaused && levelUpMenu.active) {
            // Still draw the game in the background (frozen state)
            drawGameState()

            // Draw level-up menu overlay
            drawLevelUpMenu()

            // Handle menu input
            handleLevelUpMenuInput()

            return // Skip all game updates
        }

        // Enemy spawning
        let currentTime = Date.now()

        // Check if swarm should end
        if (swarmActive) {
            let swarmDuration = 2500 * swarmNumber // 2.5 seconds * swarmNumber (in milliseconds)
            if (currentTime - swarmStartTime >= swarmDuration) {
                swarmActive = false
                // Decrease spawn rate by 25% after each swarm (spawn 25% faster)
                normalSpawnInterval *= 0.75
                enemySpawnInterval = normalSpawnInterval
                // Increase enemies needed for next swarm by 20
                swarmTriggerInterval += 9
            }
        }

        // Check if we should trigger a new swarm
        if (!swarmActive && enemiesKilledSinceLastSwarm >= swarmTriggerInterval) {
            swarmActive = true
            swarmNumber++
            swarmStartTime = currentTime
            enemiesKilledSinceLastSwarm = 0
            enemySpawnInterval = swarmSpawnInterval
        }

        // Spawn enemies based on current interval
        if ((currentTime - lastEnemySpawnTime >= enemySpawnInterval) || enemies.length == 0) {
            spawnEnemy()
            lastEnemySpawnTime = currentTime
        }

        // Player automatic attack (all weapons)
        let newProjectiles = player.attackAll()
        if (newProjectiles.length > 0) {
            projectiles.push(...newProjectiles)
        }

        // Build quadtree for efficient collision detection
        let enemyQuadtree = new Quadtree({x: 0, y: 0, width: 1280, height: 720}, 8)
        for (let enemy of enemies) {
            if (!enemy.dead) {
                enemyQuadtree.insert(enemy)
            }
        }

        // Update projectiles and check collisions
        for (let i = projectiles.length - 1; i >= 0; i--) {
            projectiles[i].update(ground.y, enemies)

            // Query quadtree for nearby enemies instead of checking all
            let searchRadius = projectiles[i].radius + 50 // Search area around projectile
            let queryRange = {
                x: projectiles[i].x - searchRadius,
                y: projectiles[i].y - searchRadius,
                width: searchRadius * 2,
                height: searchRadius * 2
            }
            let nearbyEnemies = enemyQuadtree.query(queryRange)

            // Check collision with nearby enemies only
            for (let enemy of nearbyEnemies) {
                if (projectiles[i].checkCollision(enemy)) {
                    enemy.takeDamage(projectiles[i].damage)
                    player.stats.shotsHit++
                    player.stats.damageDealt += projectiles[i].damage

                    // Apply knockback
                    if (projectiles[i].knockback > 0) {
                        // Calculate horizontal direction from player to enemy
                        let playerCenterX = player.x + player.width / 2
                        let enemyCenterX = enemy.x + enemy.width / 2
                        let dx = enemyCenterX - playerCenterX

                        // Apply horizontal knockback away from player (3x for visibility)
                        if (dx !== 0) {
                            enemy.xmom += (dx / Math.abs(dx)) * projectiles[i].knockback * 3
                        }

                        // Apply upward knockback (negative is up, 0.5x for small hop)
                        enemy.ymom -= projectiles[i].knockback * 0.5
                    }

                    // Apply area damage for missiles on impact
                    if (projectiles[i].isHoming && projectiles[i].dead && projectiles[i].explosionRadius > 0) {
                        let explosionRange = {
                            x: projectiles[i].x - projectiles[i].explosionRadius,
                            y: projectiles[i].y - projectiles[i].explosionRadius,
                            width: projectiles[i].explosionRadius * 2,
                            height: projectiles[i].explosionRadius * 2
                        }
                        let explosionEnemies = enemyQuadtree.query(explosionRange)

                        for (let nearbyEnemy of explosionEnemies) {
                            if (nearbyEnemy === enemy || nearbyEnemy.dead) continue

                            let dx = (nearbyEnemy.x + nearbyEnemy.width/2) - projectiles[i].x
                            let dy = (nearbyEnemy.y + nearbyEnemy.height/2) - projectiles[i].y
                            let dist = Math.sqrt(dx*dx + dy*dy)

                            if (dist <= projectiles[i].explosionRadius) {
                                nearbyEnemy.takeDamage(projectiles[i].explosionDamage)
                                player.stats.damageDealt += projectiles[i].explosionDamage
                            }
                        }
                    }
                }
            }

            // Remove dead projectiles and create explosions
            if (projectiles[i].dead) {
                if (projectiles[i].shouldExplode) {
                    // Create explosion visual
                    let explosionRadius = projectiles[i].explosionRadius || 50
                    let explosionColor = projectiles[i].isHoming ? "#ff0088" : "#ff8800"
                    explosions.push(new Explosion(projectiles[i].x, projectiles[i].y, explosionRadius, explosionColor))
                }
                projectiles.splice(i, 1)
            }
        }

        // Update enemies and check for dead ones
        for (let i = enemies.length - 1; i >= 0; i--) {
            enemies[i].update(ground.y, player)

            // Check collision with player and deal damage
            if (enemies[i].checkPlayerCollision(player)) {
                // Enemy damage scales: base damage + 1 per 400 enemies killed
                let scaledDamage = enemies[i].contactDamage + Math.floor(player.stats.enemiesKilled / 400)
                player.takeDamage(scaledDamage)
                enemies[i].resolvePlayerCollision(player)
            }

            // Drop experience and remove dead enemies
            if (enemies[i].dead) {
                let newOrbs = enemies[i].dropExperience(swarmNumber)
                experienceOrbs.push(...newOrbs)
                player.stats.enemiesKilled++
                enemiesKilledSinceLastSwarm++
                enemies.splice(i, 1)
            }
        }

        // Enemy-to-enemy collision (optimized with quadtree)
        for (let i = 0; i < enemies.length; i++) {
            let enemy = enemies[i]
            // Query for nearby enemies only
            let searchRadius = enemy.radius + 30
            let queryRange = {
                x: enemy.x + enemy.width/2 - searchRadius,
                y: enemy.y + enemy.height/2 - searchRadius,
                width: searchRadius * 2,
                height: searchRadius * 2
            }
            let nearbyEnemies = enemyQuadtree.query(queryRange)

            for (let otherEnemy of nearbyEnemies) {
                if (enemy !== otherEnemy && enemy.checkEnemyCollision(otherEnemy)) {
                    enemy.resolveEnemyCollision(otherEnemy)
                }
            }
        }

        // Update experience orbs
        for (let i = experienceOrbs.length - 1; i >= 0; i--) {
            experienceOrbs[i].update(player, ground.y)

            if (experienceOrbs[i].collected) {
                experienceOrbs.splice(i, 1)
            }
        }

        // Update explosions
        for (let i = explosions.length - 1; i >= 0; i--) {
            explosions[i].update()

            if (explosions[i].dead) {
                explosions.splice(i, 1)
            }
        }

        // Update particles
        for (let i = particles.length - 1; i >= 0; i--) {
            particles[i].update()

            if (particles[i].dead) {
                particles.splice(i, 1)
            }
        }

        // Update player
        player.handleInput()
        player.update(ground.y)

        // Apply health regeneration
        player.applyHealthRegen()

        // Update and apply special weapons (aura, orbiters) using quadtree
        frameCount++
        for (let weapon of player.weapons) {
            if (weapon.type === "aura") {
                let damage = weapon.applyDamage(player, enemyQuadtree)
                player.stats.damageDealt += damage
            } else if (weapon.type === "orbiter") {
                weapon.update(player, frameCount)
                let damage = weapon.checkCollisions(player, enemyQuadtree)
                player.stats.damageDealt += damage
            }
        }

        // Check if player died
        if (player.isDead && !gameOver) {
            gameOver = true
            createDeathParticles(player)
        }

        // Draw everything
        ground.draw()

        for (let enemy of enemies) {
            enemy.draw()
        }

        for (let projectile of projectiles) {
            projectile.draw()
        }

        for (let explosion of explosions) {
            explosion.draw()
        }

        for (let orb of experienceOrbs) {
            orb.draw()
        }

        for (let particle of particles) {
            particle.draw()
        }

        // Draw special weapons (aura behind player, orbiters on top)
        for (let weapon of player.weapons) {
            if (weapon.type === "aura") {
                weapon.draw(player)
            }
        }

        player.draw()

        for (let weapon of player.weapons) {
            if (weapon.type === "orbiter") {
                weapon.draw()
            }
        }

        // Draw UI
        drawUI()
    }

    function restartGame() {
        // Reset player
        player = new Character(640 - 8, 500 - 32, 16, 32, "white")

        // Clear all arrays
        enemies = []
        experienceOrbs = []
        projectiles = []
        explosions = []
        particles = []

        // Reset game state
        gameOver = false
        deathAnimationComplete = false
        gamePaused = false
        levelUpMenu.active = false
        levelUpMenu.choices = []
        levelUpMenu.selectedIndex = 0
        frameCount = 0

        // Reset enemy spawning
        normalSpawnInterval = 2000 // Reset to initial value
        lastEnemySpawnTime = Date.now()
        enemySpawnInterval = normalSpawnInterval

        // Reset swarm system
        swarmActive = false
        swarmStartTime = 0
        swarmNumber = 0
        enemiesKilledSinceLastSwarm = 0
        swarmTriggerInterval = 50
    }

    function drawGameState() {
        // Draw everything (frozen state for menu background)
        ground.draw()

        for (let enemy of enemies) {
            enemy.draw()
        }

        for (let projectile of projectiles) {
            projectile.draw()
        }

        for (let explosion of explosions) {
            explosion.draw()
        }

        for (let orb of experienceOrbs) {
            orb.draw()
        }

        for (let particle of particles) {
            particle.draw()
        }

        // Don't draw player if dead
        if (!player.isDead) {
            player.draw()
        }

        // Draw UI
        drawUI()
    }

    function drawGameOver() {
        // Draw the game state in background
        ground.draw()

        for (let enemy of enemies) {
            enemy.draw()
        }

        for (let projectile of projectiles) {
            projectile.draw()
        }

        for (let explosion of explosions) {
            explosion.draw()
        }

        for (let orb of experienceOrbs) {
            orb.draw()
        }

        for (let particle of particles) {
            particle.draw()
        }

        // Semi-transparent dark overlay
        canvas_context.fillStyle = "rgba(0, 0, 0, 0.8)"
        canvas_context.fillRect(0, 0, canvas.width, canvas.height)

        // Game Over box
        let boxWidth = 700
        let boxHeight = 520
        let boxX = (canvas.width - boxWidth) / 2
        let boxY = (canvas.height - boxHeight) / 2

        // Box background
        canvas_context.fillStyle = "#1a1a1a"
        canvas_context.fillRect(boxX, boxY, boxWidth, boxHeight)

        // Box border
        canvas_context.strokeStyle = "#ff0000"
        canvas_context.lineWidth = 4
        canvas_context.strokeRect(boxX, boxY, boxWidth, boxHeight)

        // Title
        canvas_context.fillStyle = "#ff0000"
        canvas_context.font = "bold 48px monospace"
        canvas_context.textAlign = "center"
        canvas_context.fillText("GAME OVER", canvas.width / 2, boxY + 60)

        // Subtitle
        canvas_context.fillStyle = "#ffffff"
        canvas_context.font = "20px monospace"
        canvas_context.fillText(`Level ${player.level} - ${formatTime(player.getSurvivalTime())} Survived`, canvas.width / 2, boxY + 95)

        // Stats
        let statsY = boxY + 140
        let lineHeight = 32
        canvas_context.font = "18px monospace"
        canvas_context.textAlign = "left"

        let stats = [
            { label: "Enemies Killed", value: player.stats.enemiesKilled },
            { label: "Damage Dealt", value: Math.floor(player.stats.damageDealt) },
            { label: "Damage Taken", value: Math.floor(player.stats.damageTaken) },
            { label: "Shots Fired", value: player.stats.shotsFired },
            { label: "Shots Hit", value: player.stats.shotsHit },
            { label: "Accuracy", value: `${player.getAccuracy().toFixed(1)}%` },
            { label: "Distance Moved", value: `${Math.floor(player.stats.distanceMoved)} px` },
            { label: "Jumps", value: player.stats.jumps },
            { label: "Time in Air", value: formatTime(Math.floor(player.stats.timeInAir / 1000)) }
        ]

        // Two column layout
        let col1X = boxX + 60
        let col2X = boxX + boxWidth / 2 + 30
        let colWidth = boxWidth / 2 - 90

        for (let i = 0; i < stats.length; i++) {
            let stat = stats[i]
            let x = (i < 5) ? col1X : col2X
            let y = statsY + (i % 5) * lineHeight

            // Stat label
            canvas_context.fillStyle = "#aaaaaa"
            canvas_context.fillText(stat.label + ":", x, y)

            // Stat value (right aligned in column)
            canvas_context.fillStyle = "#00ff00"
            canvas_context.textAlign = "right"
            canvas_context.fillText(String(stat.value), x + colWidth, y)
            canvas_context.textAlign = "left"
        }

        // Calculate score
        let score = calculateScore()
        canvas_context.fillStyle = "#ffff00"
        canvas_context.font = "bold 28px monospace"
        canvas_context.textAlign = "center"
        canvas_context.fillText(`FINAL SCORE: ${score}`, canvas.width / 2, boxY + boxHeight - 80)

        // Instructions
        canvas_context.fillStyle = "#888888"
        canvas_context.font = "16px monospace"
        canvas_context.fillText("Press R to restart", canvas.width / 2, boxY + boxHeight - 35)

        canvas_context.textAlign = "left" // Reset
    }

    function formatTime(seconds) {
        let mins = Math.floor(seconds / 60)
        let secs = seconds % 60
        return `${mins}:${secs.toString().padStart(2, '0')}`
    }

    function calculateScore() {
        let score = 0
        score += player.stats.enemiesKilled * 100
        score += Math.floor(player.stats.damageDealt)
        score += player.stats.shotsHit * 10
        score += player.level * 500
        score += player.getSurvivalTime() * 0

        // Accuracy bonus
        let accuracy = player.getAccuracy()
        if (accuracy > 50) {
            score += Math.floor((accuracy - 50) * 20)
        }

        return score
    }

    function drawUI() {
        canvas_context.fillStyle = "white"
        canvas_context.font = "16px monospace"
        canvas_context.fillText(`Level: ${player.level}`, 10, 20)
        canvas_context.fillText(`XP: ${player.experience}/${player.experienceToNextLevel}`, 10, 40)

        // Draw health bar at the top
        let healthBarX = 10
        let healthBarY = 55
        let healthBarWidth = 300
        let healthBarHeight = 25
        let healthPercent = player.upgrades.health / player.upgrades.maxHealth

        // Background (dark red)
        canvas_context.fillStyle = "#440000"
        canvas_context.fillRect(healthBarX, healthBarY, healthBarWidth, healthBarHeight)

        // Health fill (gradient from green to red based on health)
        if (healthPercent > 0.5) {
            canvas_context.fillStyle = "#00ff00" // Green
        } else if (healthPercent > 0.25) {
            canvas_context.fillStyle = "#ffaa00" // Orange
        } else {
            canvas_context.fillStyle = "#ff0000" // Red
        }
        canvas_context.fillRect(healthBarX, healthBarY, healthBarWidth * healthPercent, healthBarHeight)

        // Border
        canvas_context.strokeStyle = "white"
        canvas_context.lineWidth = 2
        canvas_context.strokeRect(healthBarX, healthBarY, healthBarWidth, healthBarHeight)

        // Health text
        canvas_context.fillStyle = "white"
        canvas_context.font = "14px monospace"
        canvas_context.textAlign = "center"
        canvas_context.fillText(`${Math.ceil(player.upgrades.health)} / ${player.upgrades.maxHealth}`, healthBarX + healthBarWidth/2, healthBarY + healthBarHeight/2 + 5)
        canvas_context.textAlign = "left" // Reset text align
    }

    function drawLevelUpMenu() {
        // Semi-transparent dark overlay
        canvas_context.fillStyle = "rgba(0, 0, 0, 0.7)"
        canvas_context.fillRect(0, 0, canvas.width, canvas.height)

        // Menu box dimensions
        let menuWidth = 600
        let menuHeight = 400
        let menuX = (canvas.width - menuWidth) / 2
        let menuY = (canvas.height - menuHeight) / 2

        // Menu background
        canvas_context.fillStyle = "#222222"
        canvas_context.fillRect(menuX, menuY, menuWidth, menuHeight)

        // Menu border
        canvas_context.strokeStyle = "#ffff00"
        canvas_context.lineWidth = 4
        canvas_context.strokeRect(menuX, menuY, menuWidth, menuHeight)

        // Title
        canvas_context.fillStyle = "#ffff00"
        canvas_context.font = "bold 32px monospace"
        canvas_context.textAlign = "center"
        canvas_context.fillText("LEVEL UP!", canvas.width / 2, menuY + 50)

        // Subtitle
        canvas_context.fillStyle = "white"
        canvas_context.font = "18px monospace"
        canvas_context.fillText("Choose a stat to upgrade:", canvas.width / 2, menuY + 85)

        // Draw each choice
        let choiceHeight = 80
        let choiceSpacing = 10
        let choiceStartY = menuY + 120

        for (let i = 0; i < levelUpMenu.choices.length; i++) {
            let choice = levelUpMenu.choices[i]
            let choiceY = choiceStartY + i * (choiceHeight + choiceSpacing)
            let isSelected = i === levelUpMenu.selectedIndex

            // Choice background
            if (isSelected) {
                canvas_context.fillStyle = "#444444"
            } else {
                canvas_context.fillStyle = "#333333"
            }
            canvas_context.fillRect(menuX + 20, choiceY, menuWidth - 40, choiceHeight)

            // Choice border
            if (isSelected) {
                canvas_context.strokeStyle = "#00ff00"
                canvas_context.lineWidth = 3
            } else {
                canvas_context.strokeStyle = "#666666"
                canvas_context.lineWidth = 2
            }
            canvas_context.strokeRect(menuX + 20, choiceY, menuWidth - 40, choiceHeight)

            // Choice text
            canvas_context.fillStyle = isSelected ? "#00ff00" : "white"
            canvas_context.font = "bold 20px monospace"
            canvas_context.textAlign = "left"
            canvas_context.fillText(`${i + 1}. ${choice.displayName}`, menuX + 40, choiceY + 30)

            // Stats/Description text
            canvas_context.fillStyle = isSelected ? "#ccffcc" : "#cccccc"
            canvas_context.font = "16px monospace"

            if (choice.type === 'stat') {
                let upgradeText = `${choice.currentValue.toFixed(2)} → ${choice.newValue.toFixed(2)} (+${choice.upgradeAmount.toFixed(2)})`
                canvas_context.fillText(upgradeText, menuX + 40, choiceY + 55)
            } else if (choice.type === 'weapon') {
                canvas_context.fillText(choice.description, menuX + 40, choiceY + 55)
            }
        }

        // Instructions
        canvas_context.fillStyle = "#aaaaaa"
        canvas_context.font = "14px monospace"
        canvas_context.textAlign = "center"
        canvas_context.fillText("Press 1, 2, or 3 to select (or use W/S and ENTER)", canvas.width / 2, menuY + menuHeight - 20)

        canvas_context.textAlign = "left" // Reset
    }

    // Track key presses for menu navigation (to prevent repeat)
    let menuKeyPressed = {}

    function handleLevelUpMenuInput() {
        // Number key selection (1, 2, 3)
        if (keysPressed['1'] && levelUpMenu.choices.length >= 1) {
            selectMenuChoice(0)
        } else if (keysPressed['2'] && levelUpMenu.choices.length >= 2) {
            selectMenuChoice(1)
        } else if (keysPressed['3'] && levelUpMenu.choices.length >= 3) {
            selectMenuChoice(2)
        }

        // W/S navigation
        if ((keysPressed['w'] || keysPressed['W']) && !menuKeyPressed['w']) {
            menuKeyPressed['w'] = true
            levelUpMenu.selectedIndex = Math.max(0, levelUpMenu.selectedIndex - 1)
        }
        if (!keysPressed['w'] && !keysPressed['W']) {
            menuKeyPressed['w'] = false
        }

        if ((keysPressed['s'] || keysPressed['S']) && !menuKeyPressed['s']) {
            menuKeyPressed['s'] = true
            levelUpMenu.selectedIndex = Math.min(levelUpMenu.choices.length - 1, levelUpMenu.selectedIndex + 1)
        }
        if (!keysPressed['s'] && !keysPressed['S']) {
            menuKeyPressed['s'] = false
        }

        // Enter to confirm
        if (keysPressed['Enter'] && !menuKeyPressed['enter']) {
            menuKeyPressed['enter'] = true
            selectMenuChoice(levelUpMenu.selectedIndex)
        }
        if (!keysPressed['Enter']) {
            menuKeyPressed['enter'] = false
        }
    }

    function selectMenuChoice(index) { 
        if (index < 0 || index >= levelUpMenu.choices.length) return

        let choice = levelUpMenu.choices[index]
        player.applyStatUpgrade(choice)

        // Calculate pause duration and adjust weapon timers
        let pauseDuration = Date.now() - pauseStartTime

        // Add pause duration to all weapon lastAttackTime values
        for (let weapon of player.weapons) {
            weapon.lastAttackTime += pauseDuration
        }

        // Close menu and resume game
        levelUpMenu.active = false
        gamePaused = false
        levelUpMenu.choices = []
        levelUpMenu.selectedIndex = 0
    }






    /*
        // Fluid simulation step
        vel_step(u, v, u_prev, v_prev, 0.0000001, 0.016)
        dens_step(dens, dens_prev, u, v, 0.00001, 0.016)

        // Add velocity from mouse movement
        if (TIP_engine.x && TIP_engine.y) {
            let dx = TIP_engine.x - prevMouseX
            let dy = TIP_engine.y - prevMouseY
            addVelocity(TIP_engine.x, TIP_engine.y, dx * 5, dy * 5)
            addDensity(TIP_engine.x, TIP_engine.y, 100)
            prevMouseX = TIP_engine.x
            prevMouseY = TIP_engine.y
        }

        // Fade density
        for (let i = 0; i < N * N; i++) {
            dens[i] *= 0.99
        }

        // Render
        renderFluid()

        //game code goes here including draw and run style function calls

        */// old main